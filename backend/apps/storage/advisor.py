from apps.storage.models import ModelCandidate, HardwareScan

class LLMAdvisor:
    @staticmethod
    def get_recommendations(hardware_info):
        """
        hardware_info: dict with total_ram_gb, available_disk_gb, vram_gb
        """
        candidates = ModelCandidate.objects.all()
        recommendations = []

        ram = hardware_info.get('total_ram_gb', 0)
        disk = hardware_info.get('available_disk_gb', 0)
        vram = hardware_info.get('vram_gb', 0)

        for model in candidates:
            is_compatible = (ram >= model.min_ram_gb) and (disk >= model.min_disk_gb)
            
            # Simple scoring or status
            status = 'green' if is_compatible else 'red'
            if is_compatible and ram < (model.min_ram_gb + 2):
                status = 'amber' # Tight on RAM
            
            recommendations.append({
                'model_name': model.name,
                'min_ram': model.min_ram_gb,
                'min_disk': model.min_disk_gb,
                'compatible': is_compatible,
                'status': status
            })

        return sorted(recommendations, key=lambda x: x['compatible'], reverse=True)
