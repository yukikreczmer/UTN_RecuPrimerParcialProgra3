const urlAPI = "https://examenesutn.vercel.app/api/PersonaCiudadanoExtranjero";
let listaPersonas=[];

class Persona{
    constructor(id, nombre, apellido, fechaNacimiento){
        this.id=id;
        this.nombre=nombre;
        this.apellido=apellido;
        this.fechaNacimiento=fechaNacimiento;
    }

    toString(){
        return;
    }    
}

    class Ciudadano extends Persona{
        constructor(id, nombre, apellido, fechaNacimiento, dni){
            super(id,nombre, apellido, fechaNacimiento);
            this.dni=dni;
        }
    }

    class Extranjero extends Persona{
        constructor(id, nombre, apellido, fechaNacimiento, paisOrigen){
        super(id,nombre, apellido, fechaNacimiento);
        this.paisOrigen=paisOrigen;
        }
    }


    function $(id){
        return document.getElementById(id);
    }

        
    function dibujarTabla(personas) {
            
        const elementosBody = $("elementosBody");
        elementosBody.innerHTML = "";        
        personas.forEach( p => {                
            let fila = document.createElement("tr");                
            let celda = document.createElement("td");

            celda.appendChild(document.createTextNode(p.id));
            fila.appendChild(celda);                            
            
            celda = document.createElement("td");
            celda.appendChild(document.createTextNode(p.nombre));                
            fila.appendChild(celda);
            
            celda = document.createElement("td");
            celda.appendChild(document.createTextNode(p.apellido));
            fila.appendChild(celda);

            celda = document.createElement("td");                
            celda.appendChild(document.createTextNode(p.fechaNacimiento.toString()));
            fila.appendChild(celda);

            celda = document.createElement("td");                
                if(p.dni == undefined){
                    celda.appendChild(document.createTextNode("N/A"))
                }else{
                    celda.appendChild(document.createTextNode(p.dni))
                };
            
                fila.appendChild(celda);
                            
            celda = document.createElement("td");
            if(p.paisOrigen == undefined){
                    celda.appendChild(document.createTextNode("N/A"))
                }else{
                    celda.appendChild(document.createTextNode(p.paisOrigen))
                };            
            fila.appendChild(celda);
            celda = document.createElement("td");            
            let boton = document.createElement("button");
            boton.persona = p;                
            boton.appendChild(document.createTextNode("Modificar"));
            boton.addEventListener("click",() => {ModificarNombre(p)});
            celda.appendChild(boton);
            fila.appendChild(celda);

            celda = document.createElement("td");            
            boton = document.createElement("button");
            boton.persona = p;                
            boton.appendChild(document.createTextNode("Eliminar"));
            boton.addEventListener("click",() => {EliminarPersona(p)});
            celda.appendChild(boton);
            fila.appendChild(celda);
            
            
            
            //AGREGO TODO A LA TABLA
            elementosBody.appendChild(fila);
            
        } 
    );
    
    }


async function obtenerYGenerarLista() {

    try {
        const respuesta = await fetch(urlAPI, {
            method: 'GET'
        });

        if (respuesta.ok && respuesta.status === 200) {
            const dataJson = await respuesta.json();            
            listaPersonas = dataJson.map(obj => {
                const { id, nombre, apellido, fechaNacimiento, dni, paisOrigen } = obj;                                
                if (dni !== undefined) {
                    return new Ciudadano(id, nombre, apellido, fechaNacimiento, dni);
                } else if (paisOrigen !== undefined) {
                    return new Extranjero(id, nombre, apellido, fechaNacimiento, paisOrigen);
                }                                
            });
            
            dibujarTabla(listaPersonas);

        } else {            
            throw new Error(`Error ${respuesta.status}: No se pudo obtener la lista de personas.`);
        }

    } catch (error) {        
        console.error("Error al obtener datos:", error.message);
        alert(`ADVERTENCIA: ${error.message}. No se pudo cargar la lista.`);
    }
}
function validarCampos(tipo) {
  
    const nombre = $('txtNombre').value.trim();
    const apellido = $('txtApellido').value.trim();
    const fechaNacimiento = $('dtFechaNacimiento').value;

    if (nombre.length === 0) {
        alert("El campo Nombre no puede ser nulo.");    
        return false;
    }

    if (apellido.length === 0) {
        alert("El campo Apellido no puede ser nulo.");
        return false;
    }

    if (!fechaNacimiento) {
        alert("Debe seleccionar una Fecha de Nacimiento.");        
        return false;
    }    

    if (tipo === 'Ciudadano') {
        const dni = $('txtDni').value;                
        if (isNaN(dni) || dni <= 0) {
            alert("El DNI debe ser un número válido y mayor a 0.");            
            return false;
        }
    } 
    
    else if (tipo === 'Extranjero') {
        const paisOrigen = $('txtPaisOrigen').value.trim();
        
        // País Origen: No nulo
        if (paisOrigen.length === 0) {
            alert("El campo País de Origen no puede ser nulo.");           
            return false;
        }
    }

    return true; // Pasa todas las validaciones
}


function ModificarNombre(p){
    alert("nombre modificado de: "+p.nombre);
}

function EliminarPersona(p){
    alert("Persona eliminada: "+p.nombre);
}

let form=$("abmForm");
form.addEventListener("submit",manejarABM);



async function manejarABM() {
    let tipoPersona = $("slcTipo");
    if(!validarCampos(tipoPersona)){
        return;
    }
    let datosFormulario = {
        nombre: $('txtNombre').value.trim(),
        apellido: $('txtApellido').value.trim(),       
        fechaNacimiento: $('dtFechaNacimiento').value, 
    };
        
    if (tipo === 'Ciudadano') {
        datosFormulario.dni = $('txtDni').value;
    } else if (tipo === 'Extranjero') {
        datosFormulario.paisOrigen = $('txtPaisOrigen').value;
    }
        
    let operacionExitosa = false;
    let mensajeAdvertencia = "No se pudo realizar la operación de Alta.";

        try {
            const respuesta = await fetch(urlAPI, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json' 
                },
                body: JSON.stringify(datosFormulario) 
            });            
            const data = await respuesta.json(); 
            
            if (respuesta.ok && respuesta.status === 200) {                               
                const nuevoId = data.id;                
                let nuevoElemento;
                if (tipo === 'Ciudadano') {
                    nuevoElemento = new Ciudadano(nuevoId, datosFormulario.nombre, datosFormulario.apellido, datosFormulario.fechaNacimiento, datosFormulario.dni);
                } else {
                    nuevoElemento = new Extranjero(nuevoId, datosFormulario.nombre, datosFormulario.apellido, datosFormulario.fechaNacimiento, datosFormulario.paisOrigen);
                }
                
                listaPersonas.push(nuevoElemento);
                dibujarTabla(listaPersonas); 
                console.log(listaPersonas);
                
                operacionExitosa = true;
                alert(`Alta exitosa! ID asignado: ${nuevoId}`);
                
            } else {                
                mensajeAdvertencia = `Error ${respuesta.status}`;
            }

        } catch (error) {                        
            mensajeAdvertencia = `ADVERTENCIA: Fallo en intento de alta. ${error.message}`;
            
        }
            
        if (!operacionExitosa) {
            alert(mensajeAdvertencia); 
        }
    }
     


obtenerYGenerarLista();
