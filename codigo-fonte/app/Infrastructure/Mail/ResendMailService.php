<?php

namespace App\Infrastructure\Mail;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

final class ResendMailService
{
    private string $apiKey;
    private string $fromEmail;
    private string $fromName;

    public function __construct()
    {
        $this->apiKey    = config('services.resend.key') ?? '';
        $this->fromEmail = config('mail.from.address') ?? 'onboarding@resend.dev';
        $this->fromName  = config('mail.from.name') ?? 'SMC Treinamentos';
    }

    public function sendPasswordReset(string $toEmail, string $toName, string $resetUrl): void
    {
        $html = $this->buildHtml($toName, $resetUrl);

        $response = Http::withToken($this->apiKey)
            ->post('https://api.resend.com/emails', [
                'from'    => "{$this->fromName} <{$this->fromEmail}>",
                'to'      => [$toEmail],
                'subject' => 'Redefinição de Senha — SMC Treinamentos',
                'html'    => $html,
            ]);

        if ($response->failed()) {
            Log::error('Resend send failed', [
                'status' => $response->status(),
                'body'   => $response->body(),
            ]);
        }
    }

    private function buildHtml(string $name, string $resetUrl): string
    {
        $firstName = explode(' ', trim($name))[0];

        return <<<HTML
<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Redefinição de Senha — SMC Treinamentos</title>
</head>
<body style="margin:0;padding:0;background-color:#1a0d07;font-family:Arial,Helvetica,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#1a0d07;padding:40px 16px;">
    <tr>
      <td align="center">
        <table width="560" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;width:100%;background-color:#2A1208;border-radius:12px;overflow:hidden;border:1px solid rgba(255,245,238,0.12);">

          <!-- HEADER -->
          <tr>
            <td style="background:linear-gradient(135deg,#2A1208 0%,#7A3E25 100%);padding:36px 40px;text-align:center;">
              <p style="margin:0 0 6px;color:#FFF5EE;font-size:20px;letter-spacing:6px;text-transform:uppercase;font-weight:700;font-family:Arial,Helvetica,sans-serif;">SMC</p>
              <p style="margin:0 0 4px;color:#FFF5EE;font-size:11px;letter-spacing:3px;text-transform:uppercase;font-weight:400;">Sociedade Mineira de Cultura</p>
              <p style="margin:8px 0 0;color:rgba(255,245,238,0.5);font-size:9px;letter-spacing:3px;text-transform:uppercase;">Controle de Treinamentos Corporativos</p>
            </td>
          </tr>

          <!-- DIVIDER -->
          <tr>
            <td style="height:3px;background:linear-gradient(90deg,#2A1208,#B86A48,#2A1208);"></td>
          </tr>

          <!-- BODY -->
          <tr>
            <td style="padding:40px 40px 32px;">

              <p style="margin:0 0 8px;color:rgba(255,245,238,0.5);font-size:10px;letter-spacing:3px;text-transform:uppercase;">Olá, {$firstName}</p>
              <h2 style="margin:0 0 24px;color:#FFF5EE;font-size:22px;font-weight:600;line-height:1.3;">Recebemos uma solicitação<br>de redefinição de senha.</h2>

              <p style="margin:0 0 16px;color:rgba(255,245,238,0.75);font-size:14px;line-height:1.8;">
                Se foi você quem solicitou, clique no botão abaixo para criar uma nova senha de acesso ao sistema de Controle de Treinamentos Corporativos da SMC.
              </p>

              <p style="margin:0 0 32px;color:rgba(255,245,238,0.75);font-size:14px;line-height:1.8;">
                Por segurança, este link é válido por <strong style="color:#FFF5EE;">60 minutos</strong> a partir do momento em que este email foi enviado.
              </p>

              <!-- BUTTON -->
              <table width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td align="center" style="padding:0 0 32px;">
                    <a href="{$resetUrl}"
                       style="display:inline-block;background-color:#B86A48;color:#FFF5EE;text-decoration:none;padding:16px 48px;border-radius:8px;font-size:13px;letter-spacing:3px;text-transform:uppercase;font-weight:700;font-family:Arial,Helvetica,sans-serif;">
                      Redefinir Minha Senha
                    </a>
                  </td>
                </tr>
              </table>

              <!-- DIVIDER -->
              <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom:28px;">
                <tr>
                  <td style="height:1px;background:rgba(255,245,238,0.1);"></td>
                </tr>
              </table>

              <p style="margin:0 0 12px;color:rgba(255,245,238,0.45);font-size:12px;line-height:1.7;">
                Se o botão acima não funcionar, copie e cole o link abaixo diretamente no seu navegador:
              </p>
              <p style="margin:0 0 24px;word-break:break-all;">
                <a href="{$resetUrl}" style="color:#B86A48;font-size:11px;text-decoration:none;">{$resetUrl}</a>
              </p>

              <p style="margin:0;color:rgba(255,245,238,0.35);font-size:12px;line-height:1.7;">
                Se você <strong>não solicitou</strong> a redefinição de senha, ignore este email com segurança — sua senha atual permanece inalterada e nenhuma ação é necessária.
              </p>

            </td>
          </tr>

          <!-- FOOTER -->
          <tr>
            <td style="padding:20px 40px 24px;border-top:1px solid rgba(255,245,238,0.08);text-align:center;">
              <p style="margin:0 0 4px;color:rgba(255,245,238,0.25);font-size:10px;letter-spacing:1px;text-transform:uppercase;">
                Sociedade Mineira de Cultura
              </p>
              <p style="margin:0;color:rgba(255,245,238,0.15);font-size:10px;">
                Este é um email automático — não responda a esta mensagem.
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
HTML;
    }
}
