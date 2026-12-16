def complete_profile(profile, leaders, programs, links):
    changes = []
    if not profile.parent_organization:
        profile.parent_organization = 'PCM Grogol'
        changes.append('parent_organization')
    if not profile.metrics:
        profile.metrics = [
            {'label': 'Majelis', 'value': programs.filter(group='Majelis').count()},
            {'label': 'Lembaga', 'value': programs.filter(group='Lembaga').count()},
            {'label': 'Tahun peresmian', 'value': profile.founded.year},
        ]
        changes.append('metrics')
    if changes:
        profile.save(update_fields=changes)
    leaders.filter(period='').update(period=profile.period)
    links.get_or_create(
        url='https://pdmsukoharjo.or.id/',
        defaults={'name': 'PDM Sukoharjo', 'position': 2},
    )
