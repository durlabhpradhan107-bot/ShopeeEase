import os
from django.contrib.auth import get_user_model
from django.contrib.auth.models import Group, Permission
from django.core.management.base import BaseCommand


ROLE_PERMISSIONS = {
    'Super Admin': 'ALL',
    'Store Manager': [
        'store.view_product',
        'store.add_product',
        'store.change_product',
        'store.delete_product',
        'store.view_order',
        'store.change_order',
        'store.refund_order',
    ],
    'Order Fulfillment': [
        'store.view_order',
        'store.change_order',
        'accounts.view_customuser',
    ],
    'Content Editor': [
        'store.view_product',
        'store.add_product',
        'store.change_product',
    ],
}


class Command(BaseCommand):
    help = 'Seed RBAC admin groups, model permissions, and a default Super Admin user.'

    def add_arguments(self, parser):
        parser.add_argument(
            '--email',
            default=os.getenv('ADMIN_SEED_EMAIL', 'admin@shopeease.com'),
            help='Email for the default Super Admin user.',
        )
        parser.add_argument(
            '--password',
            default=os.getenv('ADMIN_SEED_PASSWORD', 'Admin@12345!'),
            help='Password for the default Super Admin user.',
        )

    def handle(self, *args, **options):
        for role_name, perm_spec in ROLE_PERMISSIONS.items():
            group, created = Group.objects.get_or_create(name=role_name)
            action = 'Created' if created else 'Updated'

            if perm_spec == 'ALL':
                perms = Permission.objects.all()
                group.permissions.set(perms)
                self.stdout.write(
                    self.style.SUCCESS(f'{action} group "{role_name}" with all ({perms.count()}) permissions.')
                )
                continue

            assigned = []
            missing = []
            for perm_code in perm_spec:
                app_label, codename = perm_code.split('.', 1)
                perm = Permission.objects.filter(
                    content_type__app_label=app_label,
                    codename=codename,
                ).first()
                if perm:
                    assigned.append(perm)
                else:
                    missing.append(perm_code)

            group.permissions.set(assigned)
            self.stdout.write(
                self.style.SUCCESS(
                    f'{action} group "{role_name}" with {len(assigned)} permission(s).'
                )
            )
            if missing:
                self.stdout.write(
                    self.style.WARNING(
                        f'  Skipped missing permissions for "{role_name}" (models not yet created): {", ".join(missing)}'
                    )
                )

        User = get_user_model()
        email = options['email'].strip().lower()
        password = options['password']

        user, user_created = User.objects.get_or_create(
            email=email,
            defaults={
                'is_staff': True,
                'is_superuser': True,
                'is_admin_staff': True,
                'is_active': True,
            },
        )
        if user_created:
            user.set_password(password)
            user.save()
            self.stdout.write(self.style.SUCCESS(f'Created Super Admin: {email}'))
        else:
            self.stdout.write(self.style.WARNING(f'Super Admin already exists: {email}'))

        super_admin_group = Group.objects.get(name='Super Admin')
        user.groups.add(super_admin_group)
