<?php

namespace App\Enums;

enum ParentProfileStatus: string
{
    case ToContact = 'to_contact';

    case CallbackScheduled = 'callback_scheduled';

    // Invitation envoyée, en attente d'activation
    case Invited = 'invited';

    // Non intéressé / archivé
    case NotInterested = 'not_interested';

    // Compte activé
    case Active = 'active';
}
