const endpoint='https://script.google.com/macros/s/AKfycbxcFfIt2cA0ApzYLrx-WVWpGQoPg6JCYoUUmKVvfDUeH0K0B6uI8MYZ6NYbKxnG5HFfvQ/exec'
async function api(data){
 if(!endpoint)throw Error('La conexión con Google Sheets está pendiente de activación.')
 let result
 try{
 let response=await fetch(endpoint,{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',body:JSON.stringify(data)})
 result=await response.json()
 }catch{throw Error('No se pudo verificar el resultado. Vuelve a consultar antes de repetir la operación.')}
 if(result.error)throw Error(result.error)
 return result
}
