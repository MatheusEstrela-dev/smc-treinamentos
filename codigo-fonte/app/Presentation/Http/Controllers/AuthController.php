<?php

namespace App\Presentation\Http\Controllers;

use App\Application\Auth\Commands\ForgotPasswordCommand;
use App\Application\Auth\Commands\LoginCommand;
use App\Application\Auth\Commands\LogoutCommand;
use App\Application\Auth\Commands\ResetPasswordCommand;
use App\Application\Auth\Handlers\ForgotPasswordHandler;
use App\Application\Auth\Handlers\LoginHandler;
use App\Application\Auth\Handlers\LogoutHandler;
use App\Application\Auth\Handlers\ResetPasswordHandler;
use App\Domain\Auth\Exceptions\InvalidCredentialsException;
use App\Domain\Auth\Exceptions\InvalidResetTokenException;
use App\Domain\Auth\Exceptions\TooManyLoginAttemptsException;
use App\Presentation\Http\Requests\ForgotPasswordRequest;
use App\Presentation\Http\Requests\LoginRequest;
use App\Presentation\Http\Requests\ResetPasswordRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;
use Inertia\Inertia;
use Inertia\Response as InertiaResponse;

final class AuthController extends Controller
{
    public function __construct(
        private readonly LoginHandler         $loginHandler,
        private readonly LogoutHandler        $logoutHandler,
        private readonly ForgotPasswordHandler $forgotPasswordHandler,
        private readonly ResetPasswordHandler  $resetPasswordHandler,
    ) {}

    public function showLogin(): InertiaResponse
    {
        return Inertia::render('Auth/Login');
    }

    public function login(LoginRequest $request): RedirectResponse
    {
        $command = new LoginCommand(
            codigoPessoa: $request->validated('codigo_pessoa'),
            password:     $request->validated('password'),
            ip:           $request->ip() ?? '0.0.0.0',
        );

        try {
            $token = $this->loginHandler->handle($command);
        } catch (TooManyLoginAttemptsException $e) {
            return back()->withErrors([
                'codigo_pessoa' => $e->getMessage(),
            ])->withHeaders(['Retry-After' => (string) $e->retryAfterSeconds]);
        } catch (InvalidCredentialsException $e) {
            return back()->withErrors([
                'codigo_pessoa' => $e->getMessage(),
            ]);
        }

        $isProduction = app()->environment('production');

        $cookie = cookie(
            name: 'auth_token',
            value: $token,
            minutes: 60,
            path: '/',
            domain: null,
            secure: $isProduction,
            httpOnly: true,
            raw: false,
            sameSite: 'strict',
        );

        return redirect()->route('home')->withCookie($cookie);
    }

    public function logout(Request $request): RedirectResponse
    {
        $token = $request->cookie('auth_token', '');

        $this->logoutHandler->handle(new LogoutCommand($token));

        return redirect()->route('login')
            ->withCookie(cookie()->forget('auth_token'));
    }

    public function forgotPassword(ForgotPasswordRequest $request): RedirectResponse
    {
        $this->forgotPasswordHandler->handle(
            new ForgotPasswordCommand($request->validated('codigo_pessoa'))
        );

        return back()->with('status', 'Se o código informado estiver cadastrado, você receberá um email com o link de redefinição.');
    }

    public function showResetPassword(string $token): InertiaResponse
    {
        return Inertia::render('Auth/ResetPassword', ['token' => $token]);
    }

    public function resetPassword(ResetPasswordRequest $request): RedirectResponse
    {
        try {
            $this->resetPasswordHandler->handle(
                new ResetPasswordCommand(
                    token:    $request->validated('token'),
                    password: $request->validated('password'),
                )
            );
        } catch (InvalidResetTokenException $e) {
            return back()->withErrors(['token' => $e->getMessage()]);
        }

        return redirect()->route('login')
            ->with('status', 'Senha redefinida com sucesso. Faça login com sua nova senha.');
    }
}
