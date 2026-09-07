<?php

namespace App\Enums;

enum UserStatus: string
{
    // Compte créé mais mot de passe non défini
    case Pending = 'pending';

    // Compte actif (mot de passe défini)
    case Active = 'active';

    case Suspended = 'suspended';
    case Archived = 'archived';

    public function isPending(): bool
    {
        return $this === self::Pending;
    }
}
