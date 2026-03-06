from django.contrib.auth.models import AbstractUser
from django.db import models

class Skill(models.Model):
    name = models.CharField(max_length=50)
    def __str__(self):
        return self.name

class User(AbstractUser):

    ROLE_CHOICES = (
        ('student', 'Student'),
        ('staff',   'Staff'),
        ('admin',   'Admin'),
    )

    full_name = models.CharField(max_length=100, blank=True, null=True)
    role = models.CharField(max_length=10, choices=ROLE_CHOICES, blank=True)

    skills = models.ManyToManyField(Skill, blank=True)
    def __str__(self):
        return self.email