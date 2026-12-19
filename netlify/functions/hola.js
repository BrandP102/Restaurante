exports.handler = async (event) => {
  return {
    statusCode: 200,
    body: JSON.stringify({ mensaje: "Function funcionando", hora: new Date().toISOString() })
  };
};