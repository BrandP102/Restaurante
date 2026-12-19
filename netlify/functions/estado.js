import { getStore } from "@netlify/blobs";

export default async (req, context) => {
  if (req.method !== "GET") {
    return new Response(JSON.stringify({ error: "Método no permitido" }), {
      status: 405,
      headers: { "Content-Type": "application/json" }
    });
  }

  try {
    const url = new URL(req.url);
    const codigo = url.searchParams.get("codigo");

    if (!codigo) {
      return new Response(JSON.stringify({ error: "Falta el código del pedido" }), {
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

    return new Response(JSON.stringify({
      ok: true,
      codigo: pedido.codigo,
      estado: pedido.estado,
      horaPedido: pedido.horaPedido,
      horaListo: pedido.horaListo,
      horaEntregado: pedido.horaEntregado
    }), {
      status: 200,
      headers: { "Content-Type": "application/json" }
    });

  } catch (error) {
    console.error("Error en estado.js:", error);
    return new Response(JSON.stringify({ error: "Error interno" }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }
};