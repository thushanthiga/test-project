from django.core.management.base import BaseCommand
from apps.storage.models import ModelCandidate

class Command(BaseCommand):
    help = 'Seed the LLM model catalog'

    def handle(self, *args, **options):
        models = [
            {'name': 'Llama-3-8B (Quantized)', 'min_ram_gb': 8, 'min_disk_gb': 5, 'vram_required': False},
            {'name': 'Phi-3-Mini (3.8B)', 'min_ram_gb': 4, 'min_disk_gb': 2.5, 'vram_required': False},
            {'name': 'Mistral-7B-v0.3', 'min_ram_gb': 12, 'min_disk_gb': 5, 'vram_required': False},
            {'name': 'Gemma-2B', 'min_ram_gb': 4, 'min_disk_gb': 2, 'vram_required': False},
            {'name': 'DeepSeek-Coder-V2-Lite-Instruct', 'min_ram_gb': 16, 'min_disk_gb': 10, 'vram_required': False},
        ]

        for m in models:
            obj, created = ModelCandidate.objects.get_or_create(
                name=m['name'],
                defaults={
                    'min_ram_gb': m['min_ram_gb'],
                    'min_disk_gb': m['min_disk_gb'],
                    'vram_required': m['vram_required']
                }
            )
            if created:
                self.stdout.write(self.style.SUCCESS(f"Created model: {m['name']}"))
            else:
                self.stdout.write(f"Model already exists: {m['name']}")
