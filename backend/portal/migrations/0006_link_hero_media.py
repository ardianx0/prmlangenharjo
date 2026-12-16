from django.conf import settings
from django.db import migrations

from portal.data.hero_media import HERO_LOGO_FILENAME, UPGRADING_ALT, UPGRADING_CREDIT, UPGRADING_FILENAME, UPGRADING_SLUG
from portal.data.initial_news import MEDIA_PREFIX


def link_hero_media(apps, schema_editor):
    if not settings.DJANGO_LINK_SEED_MEDIA:
        return
    alias = schema_editor.connection.alias
    apps.get_model('portal', 'Profile').objects.using(alias).filter(pk=1, hero='').update(
        hero=f'{MEDIA_PREFIX}/{HERO_LOGO_FILENAME}',
    )
    apps.get_model('portal', 'News').objects.using(alias).filter(slug=UPGRADING_SLUG, image='').update(
        image=f'{MEDIA_PREFIX}/{UPGRADING_FILENAME}', image_alt=UPGRADING_ALT, image_credit=UPGRADING_CREDIT,
    )


class Migration(migrations.Migration):
    dependencies = [('portal', '0005_seed_public_content')]
    operations = [migrations.RunPython(link_hero_media, migrations.RunPython.noop)]
