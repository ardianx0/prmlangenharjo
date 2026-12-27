from django.db import models, transaction
from django.db.models.signals import post_delete, post_save, pre_save


file_fields = {}


def register_cleanup(portal_models):
    for model in portal_models:
        fields = [field for field in model._meta.fields if isinstance(field, models.FileField)]
        if fields:
            file_fields[model] = fields
            pre_save.connect(remember_files, sender=model)
            post_save.connect(clean_replaced_files, sender=model)
            post_delete.connect(clean_deleted_files, sender=model)


def delete_when_unused(field, name, using):
    def cleanup():
        # Satu gambar bisa dipakai di beberapa tempat, termasuk dua kolom profil.
        for model, fields in file_fields.items():
            for other in fields:
                if other.storage is field.storage and model.objects.using(using).filter(**{other.name: name}).exists():
                    return
        field.storage.delete(name)

    transaction.on_commit(cleanup, using=using, robust=True)


def remember_files(sender, instance, using, raw, update_fields, **kwargs):
    if raw or instance._state.adding:
        return
    names = [f.name for f in file_fields[sender] if update_fields is None or f.name in update_fields]
    if names:
        instance._previous_files = sender.objects.using(using).filter(pk=instance.pk).values(*names).first()


def clean_replaced_files(sender, instance, using, **kwargs):
    previous = instance.__dict__.pop('_previous_files', None)
    if previous:
        for field in file_fields[sender]:
            old = previous.get(field.name)
            if old and old != getattr(instance, field.name).name:
                delete_when_unused(field, old, using)


def clean_deleted_files(sender, instance, using, **kwargs):
    for field in file_fields[sender]:
        name = getattr(instance, field.name).name
        if name:
            delete_when_unused(field, name, using)
