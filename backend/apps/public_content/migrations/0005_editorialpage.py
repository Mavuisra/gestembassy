from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [
        ("public_content", "0004_civilstatusrequest_reference_and_more"),
    ]

    operations = [
        migrations.CreateModel(
            name="EditorialPage",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                (
                    "slug",
                    models.SlugField(
                        choices=[
                            ("tourism", "Tourisme"),
                            ("invest", "Investir"),
                            ("scholarships", "Bourses"),
                        ],
                        max_length=40,
                        unique=True,
                    ),
                ),
                ("title_fr", models.CharField(max_length=255)),
                ("title_en", models.CharField(blank=True, max_length=255)),
                ("title_ko", models.CharField(blank=True, max_length=255)),
                ("intro_fr", models.TextField(blank=True)),
                ("intro_en", models.TextField(blank=True)),
                ("intro_ko", models.TextField(blank=True)),
                ("payload", models.JSONField(blank=True, default=dict)),
                ("is_published", models.BooleanField(default=True)),
                ("is_provisional", models.BooleanField(default=True)),
            ],
            options={
                "verbose_name": "Page éditoriale",
                "verbose_name_plural": "Pages éditoriales",
                "ordering": ["slug"],
            },
        ),
    ]
