<?php

namespace App\Enums;

enum UserStatus: string
{
    case Invited = 'invited';
    case PendingActivation = 'pending_activation';
    case Active = 'active';
    case Suspended = 'suspended';
    case Archived = 'archived';
}
