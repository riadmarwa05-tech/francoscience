<?php

namespace App\Enums;

enum RoleCode: string
{
    case SuperAdmin = 'super_admin';
    case Admin = 'admin';
    case ContentEditor = 'content_editor';
    case Parent = 'parent';
    case Student = 'student';

    /** Roles that may access the back-office. */
    public static function adminCodes(): array
    {
        return [self::SuperAdmin->value, self::Admin->value];
    }
}
