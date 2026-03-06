from django.db import models
from django.conf import settings

User = settings.AUTH_USER_MODEL

class Report(models.Model):
    CATEGORY_CHOICES = (
        ('plumbing', 'Plumbing'),
        ('electrical', 'Electrical'),
        ('security', 'Security'),
    )

    STATUS_CHOICES = (
        ('pending', 'Pending'),
        ('assigned', 'Assigned'),
        ('in_progress', 'In Progress'),
        ('resolved', 'Resolved'),
    )

    PRIORITY_CHOICES = (
    ("low",    "Low"),
    ("medium", "Medium"),
    ("high",   "High"),
)


    title = models.CharField(max_length=255)
    description = models.TextField()

    category = models.CharField(max_length=20, choices=CATEGORY_CHOICES, blank=True)

    latitude = models.FloatField()
    longitude = models.FloatField()

    building = models.CharField(max_length=255, blank=True, default='')
    location_name = models.CharField(max_length=255, blank=True, default='')

    floor = models.CharField(max_length=50, blank=True, default='')
    room = models.CharField(max_length=50, blank=True, default='')

    priority = models.CharField(max_length=20, choices=PRIORITY_CHOICES, blank=True, default='MEDIUM')

    image = models.ImageField(upload_to='reports/', null=True, blank=True)

    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')

    created_by = models.ForeignKey(User, on_delete=models.CASCADE, related_name='reports')
    assigned_to = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):  
        return f"{self.title} ({self.get_status_display()})"