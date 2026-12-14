from django.db import models


class State(models.Model):
    TYPE_STATE = 'State'
    TYPE_UT = 'Union Territory'
    TYPE_CHOICES = [(TYPE_STATE, 'State'), (TYPE_UT, 'Union Territory')]

    name = models.CharField(max_length=120, unique=True)
    location_type = models.CharField(max_length=25, choices=TYPE_CHOICES, default=TYPE_STATE)
    code = models.CharField(max_length=10, blank=True, default='', db_index=True)

    class Meta:
        db_table = 'states'
        ordering = ['name']

    def __str__(self):
        return f"{self.name} ({self.location_type})"


class District(models.Model):
    state = models.ForeignKey(State, on_delete=models.CASCADE, related_name='districts')
    name = models.CharField(max_length=120)

    class Meta:
        db_table = 'districts'
        unique_together = ('state', 'name')
        ordering = ['name']

    def __str__(self):
        return f"{self.name}, {self.state.name}"


class City(models.Model):
    state = models.ForeignKey(State, on_delete=models.CASCADE, related_name='cities')
    district = models.ForeignKey(District, on_delete=models.CASCADE, related_name='cities')
    name = models.CharField(max_length=120, db_index=True)
    is_popular = models.BooleanField(default=False, db_index=True)
    tagline = models.CharField(max_length=255, blank=True, default='')
    image_path = models.CharField(max_length=255, blank=True, default='')

    class Meta:
        db_table = 'cities'
        unique_together = ('district', 'name')
        ordering = ['name']

    def __str__(self):
        return f"{self.name}, {self.state.name}"


class Locality(models.Model):
    city = models.ForeignKey(City, on_delete=models.CASCADE, related_name='localities')
    name = models.CharField(max_length=150, db_index=True)
    pin_code = models.CharField(max_length=6, db_index=True)

    class Meta:
        db_table = 'localities'
        unique_together = ('city', 'name', 'pin_code')
        ordering = ['name']

    def __str__(self):
        return f"{self.name} ({self.pin_code})"
