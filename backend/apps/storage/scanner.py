import psutil
import subprocess
import platform

class HardwareScanner:
    @staticmethod
    def get_ram_info():
        # Get total RAM in GB
        total_ram = psutil.virtual_memory().total
        return round(total_ram / (1024**3), 2)

    @staticmethod
    def get_disk_info(path='/'):
        # Get available disk space in GB
        disk_usage = psutil.disk_usage(path)
        return round(disk_usage.free / (1024**3), 2)

    @staticmethod
    def get_cpu_info():
        return psutil.cpu_count(logical=False)

    @staticmethod
    def get_vram_info():
        # VRAM detection is tricky and varies by platform.
        # Simple detection for macOS (Apple Silicon or Intel with system_profiler)
        if platform.system() == 'Darwin':
            try:
                # This is a simplified check; actual VRAM detection often requires more complex parsing
                res = subprocess.check_output(['sysctl', 'hw.memsize']).decode().split(':')[-1].strip()
                # Unified memory on Apple Silicon
                return 0.0 # Handled by RAM usually
            except:
                pass
        return 0.0

    @classmethod
    def perform_scan(cls):
        return {
            'total_ram_gb': cls.get_ram_info(),
            'available_disk_gb': cls.get_disk_info(),
            'cpu_cores': cls.get_cpu_info(),
            'vram_gb': cls.get_vram_info()
        }
