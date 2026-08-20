<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureUserHasRole
{
    /**
     * Allow access when the authenticated user has at least one of the
     * requested role codes. Usage: ->middleware('role:admin,super_admin').
     */
    public function handle(Request $request, Closure $next, string ...$roleCodes): Response
    {
        $user = $request->user();

        $hasRole = $user !== null && $user->roles()
            ->whereIn('code', $roleCodes)
            ->exists();

        if (! $hasRole) {
            return response()->json(['message' => 'Accès non autorisé.'], 403);
        }

        return $next($request);
    }
}
