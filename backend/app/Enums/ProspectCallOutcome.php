<?php

namespace App\Enums;

enum ProspectCallOutcome: string
{
    case Interested = 'interested';
    case NotInterested = 'not_interested';
    case CallbackRequested = 'callback_requested';
    case NoAnswer = 'no_answer';
    case WrongNumber = 'wrong_number';

    case Unclear = 'unclear';
}
