<?php

namespace App\Http\Controllers\Citizen;

use App\Http\Controllers\Controller;
use Illuminate\View\View;

class DashboardController extends Controller
{
    // Showing the page itself
    public function index(): View
    {
        return view('citizen.dashboard');
    }
}