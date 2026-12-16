from django.db import migrations

from portal.data.initial_news import PKL_ARCHIVE_DATES


def set_archive_dates(apps, schema_editor):
    news = apps.get_model('portal', 'News').objects.using(schema_editor.connection.alias)
    for slug, archive_date in PKL_ARCHIVE_DATES.items():
        news.filter(slug=slug).update(date=archive_date, archive_year=archive_date.year)


class Migration(migrations.Migration):
    dependencies = [('portal', '0008_news_archive_year')]
    operations = [migrations.RunPython(set_archive_dates, migrations.RunPython.noop)]
