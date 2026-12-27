from django.shortcuts import get_object_or_404
from rest_framework import generics, serializers, viewsets

from .api import LinkSerializer, PortalStaff
from .models import Enterprise, Priority, Profile, RelatedLink, Schedule
from .profile import EnterpriseSerializer, OrganizationSerializer, lines


class ManageProfileSerializer(OrganizationSerializer):
    shortName = serializers.CharField(source='short_name', max_length=100)
    parentOrganization = serializers.CharField(source='parent_organization', max_length=150, allow_blank=True)
    mission = serializers.CharField()
    downloadName = serializers.CharField(source='download_name', max_length=150)
    downloadDescription = serializers.CharField(source='download_description')

    class Meta(OrganizationSerializer.Meta):
        fields = [*OrganizationSerializer.Meta.fields, 'source', 'downloadName', 'downloadDescription']

    def validate_mission(self, value):
        return '\n'.join(lines(value))

    def validate_metrics(self, value):
        if not isinstance(value, list) or len(value) != 3:
            raise serializers.ValidationError('Isi tepat tiga angka penting.')
        metrics = []
        for item in value:
            if not isinstance(item, dict) or not isinstance(item.get('label'), str) or not item['label'].strip():
                raise serializers.ValidationError('Lengkapi label setiap angka.')
            number = item.get('value')
            if type(number) is not int or number < 0:
                raise serializers.ValidationError('Gunakan bilangan bulat mulai dari nol.')
            metrics.append({'label': item['label'].strip(), 'value': number})
        return metrics

    def validate_downloadName(self, value):
        if not value.lower().endswith('.txt') or any(c in value for c in '/\\\r\n'):
            raise serializers.ValidationError('Gunakan nama berkas .txt tanpa alamat folder.')
        return value

    def update(self, instance, validated_data):
        # Setiap formulir hanya menyimpan bagian yang dikirim pengurus.
        for field, value in validated_data.items():
            setattr(instance, field, value)
        if validated_data:
            instance.save(update_fields=list(validated_data))
        return instance


class ManageProfileView(generics.RetrieveUpdateAPIView):
    permission_classes = [PortalStaff]
    serializer_class = ManageProfileSerializer
    http_method_names = ['get', 'patch', 'head', 'options']

    def get_object(self):
        return get_object_or_404(Profile, pk=1)


class PrioritySerializer(serializers.ModelSerializer):
    enterpriseFocus = serializers.CharField(
        source='enterprise_focus', max_length=150, required=False, allow_blank=True,
    )

    class Meta:
        model = Priority
        fields = ['id', 'name', 'position', 'enterpriseFocus', 'program']


class ScheduleSerializer(serializers.ModelSerializer):
    class Meta:
        model = Schedule
        fields = ['id', 'name', 'position', 'schedule', 'program']


class ManageEnterpriseViewSet(viewsets.ModelViewSet):
    permission_classes = [PortalStaff]
    serializer_class = EnterpriseSerializer
    queryset = Enterprise.objects.all()


class ManagePriorityViewSet(viewsets.ModelViewSet):
    permission_classes = [PortalStaff]
    serializer_class = PrioritySerializer
    queryset = Priority.objects.all()


class ManageScheduleViewSet(viewsets.ModelViewSet):
    permission_classes = [PortalStaff]
    serializer_class = ScheduleSerializer
    queryset = Schedule.objects.all()


class ManageLinkViewSet(viewsets.ModelViewSet):
    permission_classes = [PortalStaff]
    serializer_class = LinkSerializer
    queryset = RelatedLink.objects.all()
