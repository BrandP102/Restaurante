import { getStore } from "@netlify/blobs";
import { getUser } from "@netlify/identity";

export default async (req, context) => {
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Método no permitido" }), {
      status: 405,
      headers: { "Content-Type": "application/json" }
    });
  }

  // Verificar autenticación con Netlify Identity
  const user = await getUser();
  if (!user) {
    return new Response(JSON.stringify({ error: "No autenticado" }), {
      status: 401,
      headers: { "Content-Type": "application/json" }
    });
  }

  try {
    const body = await req.json();
    const { codigo, nuevoEstado } = body;

    const estadosValidos = ["pendiente", "en preparación", "listo", "entregado", "cancelado"];
    if (!codigo || !estadosValidos.includes(nuevoEstado)) {
      return new Response(JSON.stringify({ error: "Código o estado inválido" }), {
        status: 400,
        headers: { "Content-Type": "application/json" }
      });
    }

    const store = getStore("pedidos");
    const pedido = await store.get(codigo, { type: "json" });

    if (!pedido) {
      return new Response(JSON.stringify({ error: "Pedido no encontrado" }), {
        status: 404,
        headers: { "Content-Type": "application/json" }
      });
    }

    pedido.estado = nuevoEstado;

    const ahora = new Date().toISOString();
    if (nuevoEstado === "listo" && !pedido.horaListo) pedido.horaListo = ahora;
    if (nuevoEstado === "entregado" && !pedido.horaEntregado) pedido.horaEntregado = ahora;

    await store.setJSON(codigo, pedido);

    return new Response(JSON.stringify({ ok: true, pedido }), {
      status: 200,
      headers: { "Content-Type": "application/json" }
    });

  } catch (error) {
    console.error("Error en admin-actualizar.js:", error);
    return new Response(JSON.stringify({ error: "Error interno" }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }
};