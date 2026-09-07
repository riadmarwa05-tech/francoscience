@props(['url'])
<tr>
<td class="header">
<a href="{{ $url }}" style="display: inline-block;">
<img src="{{ config('app.frontend_url', 'http://localhost:3000') }}/images/logo-email.png" class="logo" alt="{{ config('app.name', 'FrancoScience') }}" style="max-width: 180px; height: auto;">
</a>
</td>
</tr>
