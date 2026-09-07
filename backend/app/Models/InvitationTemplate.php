<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class InvitationTemplate extends Model
{
    protected $fillable = [
        'name',
        'subject',
        'body',
    ];

    /**
     * Render the template body by replacing variables with actual values.
     */
    public function render(string $firstName, string $link): string
    {
        return str_replace(
            ['{prenom}', '{lien}'],
            [$firstName, $link],
            $this->body,
        );
    }

    /**
     * Render the subject by replacing variables with actual values.
     */
    public function renderSubject(string $firstName): string
    {
        return str_replace('{prenom}', $firstName, $this->subject);
    }
}
