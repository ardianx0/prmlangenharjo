from django.apps import AppConfig


class PortalConfig(AppConfig):
    name = 'portal'

    def ready(self):
        from .file_cleanup import register_cleanup

        register_cleanup(self.get_models())
