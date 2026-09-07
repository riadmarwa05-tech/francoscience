<?php

namespace App\Enums;

enum ParentProfileStatus: string
{
    // Créé après le test, à contacter par l'admin
    case PendingActivation = 'pending_activation';

    // Appel confirmé par l'admin
    case Contacted = 'contacted';

    // Invitation envoyée, en attente d'activation
    case Invited = 'invited';

    // Non intéressé / archivé
    case NotInterested = 'not_interested';

    // Compte activé
    case Active = 'active';
}
