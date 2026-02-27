const verificarSesion = (req, res, next) => {
    if (req.session && req.session.idUsuario) {
        return next(); 
    } else {
        res.redirect('/login'); 
    }
};

const verificarSesionAdministrador = (req,res,next)=>{
    if(req.session && req.session.idUsuario && req.session.rol == 'Administrador'){
        return next();
    } else{
        res.redirect('/nueva_venta?status=error');
    }
}

module.exports = { verificarSesion,verificarSesionAdministrador };