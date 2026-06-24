import json
from django.http import StreamingHttpResponse
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Agent, Conversation, Message
from .serializers import AgentSerializer, ConversationSerializer, MessageSerializer
from .services import ChatService

class AgentViewSet(viewsets.ModelViewSet):
    queryset = Agent.objects.all()
    serializer_class = AgentSerializer

    @action(detail=True, methods=['get'])
    def export_agent(self, request, pk=None):
        agent = self.get_object()
        serializer = self.get_serializer(agent)
        return Response(serializer.data)

    @action(detail=False, methods=['post'])
    def import_agent(self, request):
        serializer = self.get_serializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class ConversationViewSet(viewsets.ModelViewSet):
    queryset = Conversation.objects.all()
    serializer_class = ConversationSerializer

    @action(detail=True, methods=['post'])
    def stream_chat(self, request, pk=None):
        conversation = self.get_object()
        user_prompt = request.data.get('prompt')
        
        if not user_prompt:
            return Response({"error": "Prompt is required"}, status=status.HTTP_400_BAD_REQUEST)

        # 1. Save User Message
        Message.objects.create(
            conversation=conversation,
            role='user',
            content=user_prompt
        )

        # 2. Setup Service
        service = ChatService(conversation.agent)
        
        # 3. Get Context
        context, sources = service.prepare_context(user_prompt)
        
        # 4. Get History
        history = []
        for msg in conversation.messages.order_by('created_at').all()[:10]: # Limit history
            history.append({"role": msg.role, "content": msg.content})

        def event_stream():
            response = service.get_llm_response(user_prompt, history, context=context)
            full_response = ""
            
            # Send RAG sources first
            yield f"data: {json.dumps({'type': 'sources', 'content': sources})}\n\n"

            for chunk in response:
                if chunk:
                    # This logic depends on the specific adapter/provider chunk format
                    # For now, we'll assume a simple text extraction or passthrough
                    try:
                        # Dummy passthrough for example:
                        text = chunk.decode('utf-8')
                        full_response += text
                        yield f"data: {json.dumps({'type': 'text', 'content': text})}\n\n"
                    except:
                        pass
            
            # 5. Save Assistant Message once done
            Message.objects.create(
                conversation=conversation,
                role='assistant',
                content=full_response,
                sources=sources
            )
            yield f"data: {json.dumps({'type': 'done'})}\n\n"

        return StreamingHttpResponse(event_stream(), content_type='text/event-stream')
