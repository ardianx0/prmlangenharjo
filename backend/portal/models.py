from pathlib import Path
from uuid import uuid4

from django.db import models
from django.utils import timezone


def upload_path(instance, filename):
    return f'portal/{uuid4().hex}{Path(filename).suffix.lower()}'


class Entry(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid4, editable=False)
    created = models.DateTimeField(auto_now_add=True)

    class Meta:
        abstract = True
        ordering = ['-created']


class News(Entry):
    title = models.CharField(max_length=255)
    slug = models.SlugField(max_length=150, unique=True)
    date = models.DateField()
    summary = models.TextField(blank=True)
    body = models.TextField()
    status = models.CharField(choices=[('draft', 'Draft'), ('published', 'Published')], max_length=10)
    image = models.ImageField(upload_to=upload_path, blank=True)
    image_alt = models.CharField(max_length=255, blank=True)


class Event(Entry):
    title = models.CharField(max_length=255)
    date = models.DateField()
    location = models.CharField(max_length=255, blank=True)
    description = models.TextField(blank=True)


class Document(Entry):
    title = models.CharField(max_length=255)
    description = models.TextField(blank=True)
    file = models.FileField(upload_to=upload_path)
    filename = models.CharField(max_length=255)


class Message(Entry):
    name = models.CharField(max_length=150)
    email = models.EmailField()
    subject = models.CharField(max_length=255)
    body = models.TextField(max_length=5000)
    date = models.DateField(default=timezone.localdate)
    read = models.BooleanField(default=False)


class Profile(models.Model):
    id = models.PositiveSmallIntegerField(primary_key=True, default=1, editable=False)
    name = models.CharField(max_length=255)
    short_name = models.CharField(max_length=100)
    village = models.CharField(max_length=100)
    district = models.CharField(max_length=100)
    regency = models.CharField(max_length=100)
    address = models.TextField()
    hours = models.CharField(max_length=255, blank=True)
    phone = models.CharField(max_length=50, blank=True)
    email = models.EmailField(blank=True)
    period = models.CharField(max_length=100)
    founded = models.DateField()
    decree = models.CharField(max_length=100)
    tagline = models.CharField(max_length=255)
    introduction = models.TextField()
    about = models.TextField()
    history = models.TextField()
    vision = models.TextField()
    mission = models.TextField(help_text='Satu misi per baris.')
    source = models.CharField(max_length=255)
    download_name = models.CharField(max_length=150)
    download_description = models.TextField()

    class Meta:
        constraints = [models.CheckConstraint(condition=models.Q(id=1), name='single_profile')]

    def __str__(self):
        return self.short_name


class OrderedItem(models.Model):
    name = models.CharField(max_length=255)
    position = models.PositiveSmallIntegerField(default=0)

    class Meta:
        abstract = True
        ordering = ['position', 'pk']

    def __str__(self):
        return self.name


class Leader(OrderedItem):
    role = models.CharField(max_length=100)
    section = models.CharField(max_length=25, choices=[
        ('chair', 'Ketua'), ('deputy', 'Wakil Ketua'), ('secretariat', 'Kesekretariatan'),
        ('treasury', 'Kebendaharaan'), ('advisor', 'Penasihat'),
    ])
    note = models.CharField(max_length=255, blank=True)
    featured = models.BooleanField(default=False)


class Program(OrderedItem):
    slug = models.SlugField(unique=True, max_length=150)
    group = models.CharField(max_length=20, choices=[('Majelis', 'Majelis'), ('Lembaga', 'Lembaga')])
    icon = models.CharField(max_length=30, default='book')
    summary = models.TextField()
    chair = models.CharField(max_length=150, blank=True)
    secretary = models.CharField(max_length=150, blank=True)
    members = models.TextField(blank=True, help_text='Satu anggota per baris.')
    activities = models.TextField(blank=True, help_text='Satu kegiatan per baris.')
    featured = models.BooleanField(default=False)


class Priority(OrderedItem):
    enterprise_focus = models.CharField(max_length=150, blank=True)
    program = models.ForeignKey(Program, null=True, blank=True, on_delete=models.SET_NULL)


class Schedule(OrderedItem):
    schedule = models.CharField(max_length=255)
    program = models.ForeignKey(Program, on_delete=models.PROTECT)


class Enterprise(OrderedItem):
    description = models.TextField(blank=True)


class RelatedLink(OrderedItem):
    url = models.URLField()
