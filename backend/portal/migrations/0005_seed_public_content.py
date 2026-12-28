from django.conf import settings
from django.db import migrations
from django.utils import timezone

from portal.data.initial_news import ARTICLES, MEDIA_PREFIX
from portal.data.organization import complete_profile


def populate(apps, schema_editor):
    alias = schema_editor.connection.alias

    def rows(name):
        return apps.get_model('portal', name).objects.using(alias)

    profile = rows('Profile').filter(pk=1).first()
    if profile:
        complete_profile(profile, rows('Leader'), rows('Program'), rows('RelatedLink'))

    if not settings.SEED_NEWS_AND_MEDIA_ON_MIGRATE:
        return

    for article in ARTICLES:
        values = article.copy()
        slug = values.pop('slug')
        filename = values.pop('filename', None)
        values.setdefault('date', timezone.localdate())
        values['status'] = 'published'
        if filename and settings.DJANGO_LINK_SEED_MEDIA:
            values['image'] = f'{MEDIA_PREFIX}/{filename}'
        rows('News').get_or_create(slug=slug, defaults=values)


class Migration(migrations.Migration):
    dependencies = [('portal', '0004_rubric_fields')]
    operations = [migrations.RunPython(populate, migrations.RunPython.noop)]
