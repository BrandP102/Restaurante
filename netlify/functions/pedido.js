const { getStore } = require("@netlify/blobs");

exports.handler = async (event) => {
  // Solo aceptar POST
  if (event.httpMethod !== "POST") {
    return {
      statusCode: 405,
      body: JSON.stringify({ error: "Método no permitido" })
    };
  }

  try {
    const body = JSON.parse(event.body || "{}");
    const { items, total, nombreCliente } = body;

    // Validaciones básicas
    if (!items || !Array.isArray(items) || items.length === 0) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: "El carrito está vacío" })
      };
    }

    if (!nombreCliente || nombreCliente.trim() === "") {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: "Falta el nombre de quien recoge" })
      };
    }

    if (typeof total !== "number" || total <= 0) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: "Total inválido" })
      };
    }

    // Generar código único de recogida
    const ahora = new Date();
    const fecha = ahora.toISOString().slice(0, 10).replace(/-/g, ""); // YYYYMMDD
    const aleatorio = Math.floor(1000 + Math.random() * 9000); // 4 dígitos
    const codigo = `PED-${fecha}-${aleatorio}`;

    // Construir el pedido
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

    // Guardar en Netlify Blobs
    const store = getStore("pedidos");
    await store.setJSON(codigo, pedido);

    return {
      statusCode: 200,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ok: true,
        codigo,
        estado: "pendiente",
        mensaje: "Pedido recibido. Guarda tu código para recoger."
      })
    };

  } catch (error) {
    console.error("Error en pedido.js:", error);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: "Error interno al procesar el pedido" })
    };
  }
};