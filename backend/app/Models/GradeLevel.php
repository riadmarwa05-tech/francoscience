<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class GradeLevel extends Model
{
    protected $fillable = ['code', 'name_ar', 'name_fr', 'sort_order', 'is_active'];
}
