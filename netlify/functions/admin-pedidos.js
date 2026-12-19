import { getStore } from "@netlify/blobs";

export default async (req, context) => {
  if (req.method !== "GET") {
    return new Response(JSON.stringify({ error: "Método no permitido" }), {
      status: 405,
      headers: { "Content-Type": "application/json" }
    });
  }

  // Verificar autenticación con Netlify Identity
  const user = context.clientContext?.user;
  if (!user) {
    return new Response(JSON.stringify({ error: "No autenticado" }), {
      status: 401,
      headers: { "Content-Type": "application/json" }
    });
  }

  try {
    const store = getStore("pedidos");
    const { blobs } = await store.list();

    const pedidos = [];
    for (const blob of blobs) {
      const pedido = await store.get(blob.key, { type: "json" });
      if (pedido) pedidos.push(pedido);
    }

    // Ordenar por horaPedido descendente (más recientes primero)
    pedidos.sort((a, b) => new Date(b.horaPedido) - new Date(a.horaPedido));

    return new Response(JSON.stringify({ ok: true, pedidos }), {
      status: 200,
      headers: { "Content-Type": "application/json" }
    });

  } catch (error) {
    console.error("Error en admin-pedidos.js:", error);
    return new Response(JSON.stringify({ error: "Error interno" }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }
};