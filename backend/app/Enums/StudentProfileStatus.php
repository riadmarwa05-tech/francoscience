<?php

namespace App\Enums;

enum StudentProfileStatus: string
{
    case Pending = 'pending';
    case Active = 'active';
    case Inactive = 'inactive';
    case Archived = 'archived';
}
