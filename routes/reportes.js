import "dotenv/config";
import express from "express";
import SibApiV3Sdk from "@getbrevo/brevo";

const router = express.Router();

// Inicializar cliente Brevo
const client = new SibApiV3Sdk.TransactionalEmailsApi();
client.setApiKey(
  SibApiV3Sdk.TransactionalEmailsApiApiKeys.apiKey,
  process.env.BREVO_API_KEY
);

// Endpoint para enviar reporte
router.post("/enviar-reporte", async (req, res) => {
  try {
    const {
      clienteNombre,
      clienteCorreo,
      tecnicoNombre,
      fechaVisita,
      trabajoRealizado,
      observaciones,
      direccion
    } = req.body;

    if (!clienteCorreo || !trabajoRealizado) {
      return res.status(400).json({ error: "Faltan datos requeridos" });
    }

    const sendSmtpEmail = {
      sender: { name: "Skynet Servicios", email: "chukyproxd@gmail.com" },
      to: [{ email: clienteCorreo }],
      subject: ` Reporte de Visita - ${clienteNombre}`,
      htmlContent: `
        <!DOCTYPE html>
        <html lang="es">
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Reporte de Visita</title>
        </head>
        <body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f3f4f6;">
          
          <!-- Contenedor Principal -->
          <table role="presentation" style="width: 100%; border-collapse: collapse; background-color: #f3f4f6; padding: 40px 20px;">
            <tr>
              <td align="center">
                
                <!-- Contenedor del Email -->
                <table role="presentation" style="max-width: 600px; width: 100%; background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
                  
                  <!-- Header -->
                  <tr>
                    <td style="background: linear-gradient(135deg, #1e40af 0%, #3b82f6 100%); padding: 40px 30px; text-align: center;">
                      <h1 style="margin: 0; color: #ffffff; font-size: 28px; font-weight: 700; letter-spacing: -0.5px;">
                         Reporte de Visita
                      </h1>
                      <p style="margin: 10px 0 0 0; color: #e0e7ff; font-size: 16px;">
                        Skynet Gestión de Servicios
                      </p>
                    </td>
                  </tr>

                  <!-- Contenido -->
                  <tr>
                    <td style="padding: 40px 30px;">
                      
                      <!-- Saludo -->
                      <p style="margin: 0 0 20px 0; color: #374151; font-size: 16px; line-height: 1.6;">
                        Estimado/a <strong style="color: #1f2937;">${clienteNombre}</strong>,
                      </p>
                      
                      <p style="margin: 0 0 30px 0; color: #6b7280; font-size: 15px; line-height: 1.6;">
                        Le enviamos el reporte detallado de la visita técnica realizada en su domicilio:
                      </p>

                      <!-- Sección: Información de la Visita -->
                      <table role="presentation" style="width: 100%; border-collapse: collapse; margin-bottom: 25px; background-color: #f9fafb; border-radius: 12px; overflow: hidden;">
                        <tr>
                          <td style="padding: 20px; border-left: 4px solid #3b82f6;">
                            <h2 style="margin: 0 0 15px 0; color: #1f2937; font-size: 18px; font-weight: 600;">
                               Información de la Visita
                            </h2>
                            <table role="presentation" style="width: 100%; border-collapse: collapse;">
                              <tr>
                                <td style="padding: 8px 0; color: #6b7280; font-size: 14px; font-weight: 600; width: 35%;">
                                  Fecha y Hora:
                                </td>
                                <td style="padding: 8px 0; color: #1f2937; font-size: 14px;">
                                  ${new Date(fechaVisita).toLocaleString("es-GT", {
                                    weekday: 'long',
                                    year: 'numeric',
                                    month: 'long',
                                    day: 'numeric',
                                    hour: '2-digit',
                                    minute: '2-digit'
                                  })}
                                </td>
                              </tr>
                              <tr>
                                <td style="padding: 8px 0; color: #6b7280; font-size: 14px; font-weight: 600;">
                                  Técnico Asignado:
                                </td>
                                <td style="padding: 8px 0; color: #1f2937; font-size: 14px;">
                                  ${tecnicoNombre}
                                </td>
                              </tr>
                              <tr>
                                <td style="padding: 8px 0; color: #6b7280; font-size: 14px; font-weight: 600; vertical-align: top;">
                                  Dirección:
                                </td>
                                <td style="padding: 8px 0; color: #1f2937; font-size: 14px;">
                                  ${direccion}
                                </td>
                              </tr>
                            </table>
                          </td>
                        </tr>
                      </table>

                      <!-- Sección: Trabajo Realizado -->
                      <table role="presentation" style="width: 100%; border-collapse: collapse; margin-bottom: 25px; background-color: #ecfdf5; border-radius: 12px; overflow: hidden;">
                        <tr>
                          <td style="padding: 20px; border-left: 4px solid #10b981;">
                            <h2 style="margin: 0 0 12px 0; color: #065f46; font-size: 18px; font-weight: 600;">
                               Trabajo Realizado
                            </h2>
                            <p style="margin: 0; color: #047857; font-size: 15px; line-height: 1.7; white-space: pre-wrap;">
${trabajoRealizado}
                            </p>
                          </td>
                        </tr>
                      </table>

                      ${observaciones ? `
                      <!-- Sección: Observaciones -->
                      <table role="presentation" style="width: 100%; border-collapse: collapse; margin-bottom: 25px; background-color: #fef3c7; border-radius: 12px; overflow: hidden;">
                        <tr>
                          <td style="padding: 20px; border-left: 4px solid #f59e0b;">
                            <h2 style="margin: 0 0 12px 0; color: #92400e; font-size: 18px; font-weight: 600;">
                               Observaciones Adicionales
                            </h2>
                            <p style="margin: 0; color: #b45309; font-size: 15px; line-height: 1.7; white-space: pre-wrap;">
${observaciones}
                            </p>
                          </td>
                        </tr>
                      </table>
                      ` : ''}

                      <!-- Nota Informativa -->
                      <table role="presentation" style="width: 100%; border-collapse: collapse; margin-bottom: 20px; background-color: #eff6ff; border-radius: 8px;">
                        <tr>
                          <td style="padding: 15px; text-align: center;">
                            <p style="margin: 0; color: #1e40af; font-size: 13px; line-height: 1.5;">
                               <strong>Importante:</strong> Guarde este reporte para futuras referencias. 
                              Si tiene alguna consulta o necesita soporte adicional, no dude en contactarnos.
                            </p>
                          </td>
                        </tr>
                      </table>

                    </td>
                  </tr>

                  <!-- Footer -->
                  <tr>
                    <td style="background-color: #1f2937; padding: 30px; text-align: center;">
                      <h3 style="margin: 0 0 10px 0; color: #ffffff; font-size: 18px; font-weight: 600;">
                        Skynet Gestión de Visitas
                      </h3>
                      <p style="margin: 0 0 15px 0; color: #9ca3af; font-size: 14px;">
                        Servicios Técnicos Profesionales
                      </p>
                      <div style="margin: 15px 0; padding-top: 15px; border-top: 1px solid #374151;">
                        <p style="margin: 0 0 5px 0; color: #d1d5db; font-size: 12px;">
                           Este es un correo automático, por favor no responder
                        </p>
                        <p style="margin: 0; color: #6b7280; font-size: 11px;">
                          © 2025 Skynet Servicios. Todos los derechos reservados.
                        </p>
                      </div>
                    </td>
                  </tr>

                </table>

                <!-- Espaciador inferior -->
                <table role="presentation" style="max-width: 600px; width: 100%; margin-top: 20px;">
                  <tr>
                    <td style="text-align: center; padding: 10px;">
                      <p style="margin: 0; color: #9ca3af; font-size: 12px;">
                        Este correo fue enviado a ${clienteCorreo}
                      </p>
                    </td>
                  </tr>
                </table>

              </td>
            </tr>
          </table>

        </body>
        </html>
      `
    };

    const response = await client.sendTransacEmail(sendSmtpEmail);

    res.json({
      success: true,
      messageId: response.messageId,
      message: "Correo enviado correctamente"
    });

  } catch (error) {
    console.error(" Error al enviar correo:", error.message);
    res.status(500).json({
      error: "Error interno al enviar correo",
      details: error.message
    });
  }
});

export default router;