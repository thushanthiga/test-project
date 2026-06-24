from rest_framework import authentication
from rest_framework import exceptions
from django.conf import settings

class LocalTokenAuthentication(authentication.BaseAuthentication):
    def authenticate(self, request):
        auth_header = request.META.get('HTTP_X_LOCAL_TOKEN')
        if not auth_header:
            return None

        internal_token = getattr(settings, 'INTERNAL_API_TOKEN', None)
        if not internal_token:
            return None

        if auth_header != internal_token:
            raise exceptions.AuthenticationFailed('Invalid local token')

        # For a single-user desktop app, we can return a dummy user or the first superuser
        from django.contrib.auth.models import User
        user = User.objects.filter(is_superuser=True).first()
        return (user, None)
