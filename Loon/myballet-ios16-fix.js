let body = $response.body;
if (body) {
  body = body.replace(
    /static\{this\.([A-Za-z0-9_$]+)=([^}]+)\}/g,
    'static $1=$2;'
  );
}
$done({ body });
