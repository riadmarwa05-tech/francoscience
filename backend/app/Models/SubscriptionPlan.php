<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class SubscriptionPlan extends Model
{
    protected $fillable = [
        'code', 'name_ar', 'name_fr', 'max_students', 'duration_days',
        'price_amount', 'currency_code', 'is_active',
    ];
}
