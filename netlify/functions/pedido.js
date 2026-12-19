import { getStore } from "@netlify/blobs";

export default async (req, context) => {
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Método no permitido" }), {
      status: 405,
      headers: { "Content-Type": "application/json" }
    });
  }

  try {
    const body = await req.json();
    const { items, total, nombreCliente } = body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return new Response(JSON.stringify({ error: "El carrito está vacío" }), {
        status: 400,
        headers: { "Content-Type": "application/json" }
      });
    }

    if (!nombreCliente || nombreCliente.trim() === "") {
      return new Response(JSON.stringify({ error: "Falta el nombre de quien recoge" }), {
        status: 400,
        headers: { "Content-Type": "application/json" }
      });
    }

    if (typeof total !== "number" || total <= 0) {
      return new Response(JSON.stringify({ error: "Total inválido" }), {
        status: 400,
        headers: { "Content-Type": "application/json" }
      });
    }

    const ahora = new Date();
    const fecha = ahora.toISOString().slice(0, 10).replace(/-/g, "");
    const aleatorio = Math.floor(1000 + Math.random() * 9000);
    const codigo = `PED-${fecha}-${aleatorio}`;

    const pedido = {
      codigo,
      nombreCliente: nombreCliente.trim(),
      items: items.map(item => ({
        id: item.id,
        nombre: item.nombre,
        precio: item.precio,
        cantidad: item.cantidad
      })),
      total,
      estado: "pendiente",
      horaPedido: ahora.toISOString(),
      horaListo: null,
      horaEntregado: null
    };

    const store = getStore("pedidos");
    await store.setJSON(codigo, pedido);

    return new Response(JSON.stringify({
      ok: true,
      codigo,
      estado: "pendiente",
      mensaje: "Pedido recibido. Guarda tu código para recoger."
    }), {
      status: 200,
      headers: { "Content-Type": "application/json" }
    });

  } catch (error) {
    console.error("Error en pedido.js:", error);
    return new Response(JSON.stringify({ error: "Error interno al procesar el pedido" }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }
};