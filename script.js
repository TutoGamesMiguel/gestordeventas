        const STORAGE_KEY = 'gestionVentasData';

        const estado = {
            productos: [],
            clientes: [],
            ventas: []
        };

        const edicion = {
            productoId: null,
            clienteId: null
        };

        const filtroBusqueda = {
            productos: '',
            clientes: '',
            ventas: ''
        };

        const ventaTemporal = [];

        const elementos = {
            mensajeEstado: document.getElementById('mensajeEstado'),
            paneles: {
                dashboard: document.getElementById('dashboardPanel'),
                productos: document.getElementById('productosPanel'),
                clientes: document.getElementById('clientesPanel'),
                ventas: document.getElementById('ventasPanel'),
                reportes: document.getElementById('reportesPanel')
            },
            resumenProductos: document.getElementById('resumenProductos'),
            resumenClientes: document.getElementById('resumenClientes'),
            resumenVentas: document.getElementById('resumenVentas'),
            resumenIngresos: document.getElementById('resumenIngresos'),
            dashboardStockBajo: document.getElementById('dashboardStockBajo'),
            dashboardVentasRecientes: document.getElementById('dashboardVentasRecientes'),
            productoNombre: document.getElementById('productoNombre'),
            productoPrecio: document.getElementById('productoPrecio'),
            productoStock: document.getElementById('productoStock'),
            productoCategoria: document.getElementById('productoCategoria'),
            btnGuardarProducto: document.getElementById('btnGuardarProducto'),
            btnLimpiarProducto: document.getElementById('btnLimpiarProducto'),
            buscarProducto: document.getElementById('buscarProducto'),
            listaProductos: document.getElementById('listaProductos'),
            clienteNombre: document.getElementById('clienteNombre'),
            clienteTelefono: document.getElementById('clienteTelefono'),
            clienteCorreo: document.getElementById('clienteCorreo'),
            btnGuardarCliente: document.getElementById('btnGuardarCliente'),
            btnLimpiarCliente: document.getElementById('btnLimpiarCliente'),
            buscarCliente: document.getElementById('buscarCliente'),
            listaClientes: document.getElementById('listaClientes'),
            ventaCliente: document.getElementById('ventaCliente'),
            ventaProducto: document.getElementById('ventaProducto'),
            ventaCantidad: document.getElementById('ventaCantidad'),
            btnAgregarDetalleVenta: document.getElementById('btnAgregarDetalleVenta'),
            btnProcesarVenta: document.getElementById('btnProcesarVenta'),
            listaDetalleVenta: document.getElementById('listaDetalleVenta'),
            totalVentaActual: document.getElementById('totalVentaActual'),
            buscarVenta: document.getElementById('buscarVenta'),
            listaVentas: document.getElementById('listaVentas'),
            reporteCantidadVentas: document.getElementById('reporteCantidadVentas'),
            reporteIngresos: document.getElementById('reporteIngresos'),
            reporteStockBajo: document.getElementById('reporteStockBajo'),
            reporteTicketPromedio: document.getElementById('reporteTicketPromedio'),
            listaStockBajo: document.getElementById('listaStockBajo'),
            listaHistorialVentas: document.getElementById('listaHistorialVentas'),
            btnExportarJSON: document.getElementById('btnExportarJSON')
        };

        cargarDatos();
        inicializarEventos();
        renderizarAplicacion();

        function cargarDatos() {
            const datosGuardados = localStorage.getItem(STORAGE_KEY);

            if (!datosGuardados) {
                return;
            }

            try {
                const parsed = JSON.parse(datosGuardados);
                estado.productos = Array.isArray(parsed.productos) ? parsed.productos : [];
                estado.clientes = Array.isArray(parsed.clientes) ? parsed.clientes : [];
                estado.ventas = Array.isArray(parsed.ventas) ? parsed.ventas : [];
            } catch (error) {
                mostrarMensaje('No se pudo leer la información guardada. Se inició una sesión limpia.', 'error');
            }
        }

        function guardarDatos() {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(estado));
        }

        function inicializarEventos() {
            document.querySelectorAll('[data-vista]').forEach(boton => {
                boton.addEventListener('click', () => cambiarVista(boton.dataset.vista));
            });

            elementos.btnGuardarProducto.addEventListener('click', guardarProducto);
            elementos.btnLimpiarProducto.addEventListener('click', limpiarFormularioProducto);
            elementos.buscarProducto.addEventListener('input', () => {
                filtroBusqueda.productos = elementos.buscarProducto.value.trim().toLowerCase();
                renderizarProductos();
            });

            elementos.btnGuardarCliente.addEventListener('click', guardarCliente);
            elementos.btnLimpiarCliente.addEventListener('click', limpiarFormularioCliente);
            elementos.buscarCliente.addEventListener('input', () => {
                filtroBusqueda.clientes = elementos.buscarCliente.value.trim().toLowerCase();
                renderizarClientes();
            });

            elementos.btnAgregarDetalleVenta.addEventListener('click', agregarDetalleVenta);
            elementos.btnProcesarVenta.addEventListener('click', procesarVenta);
            elementos.buscarVenta.addEventListener('input', () => {
                filtroBusqueda.ventas = elementos.buscarVenta.value.trim().toLowerCase();
                renderizarVentas();
                renderizarReportes();
            });

            elementos.btnExportarJSON.addEventListener('click', exportarJSON);

            [elementos.productoNombre, elementos.productoPrecio, elementos.productoStock, elementos.productoCategoria].forEach(campo => {
                campo.addEventListener('keydown', evento => {
                    if (evento.key === 'Enter') {
                        guardarProducto();
                    }
                });
            });

            [elementos.clienteNombre, elementos.clienteTelefono, elementos.clienteCorreo].forEach(campo => {
                campo.addEventListener('keydown', evento => {
                    if (evento.key === 'Enter') {
                        guardarCliente();
                    }
                });
            });

            [elementos.ventaCliente, elementos.ventaProducto, elementos.ventaCantidad].forEach(campo => {
                campo.addEventListener('keydown', evento => {
                    if (evento.key === 'Enter') {
                        agregarDetalleVenta();
                    }
                });
            });
        }

        function cambiarVista(vista) {
            document.querySelectorAll('[data-vista]').forEach(boton => {
                boton.classList.toggle('activo', boton.dataset.vista === vista);
            });

            Object.entries(elementos.paneles).forEach(([nombreVista, panel]) => {
                panel.classList.toggle('visible', nombreVista === vista);
            });

            renderizarVista(vista);
        }

        function renderizarAplicacion() {
            renderizarVista('dashboard');
            renderizarSelectsVenta();
            cambiarVista('dashboard');
        }

        function renderizarVista(vista) {
            renderizarDashboard();
            renderizarProductos();
            renderizarClientes();
            renderizarVentas();
            renderizarReportes();
            if (vista === 'ventas') {
                renderizarSelectsVenta();
            }
        }

        function mostrarMensaje(texto, tipo = 'info') {
            elementos.mensajeEstado.textContent = texto;
            elementos.mensajeEstado.className = 'mensaje-estado';

            if (tipo === 'error') {
                elementos.mensajeEstado.classList.add('error');
            }

            if (tipo === 'success') {
                elementos.mensajeEstado.classList.add('exito');
            }

            if (tipo === 'info') {
                elementos.mensajeEstado.textContent = texto;
            }

            clearTimeout(mostrarMensaje.temporizador);
            mostrarMensaje.temporizador = setTimeout(() => {
                elementos.mensajeEstado.textContent = '';
                elementos.mensajeEstado.className = 'mensaje-estado';
            }, 3200);
        }

        function formatearMoneda(valor) {
            return new Intl.NumberFormat('es-ES', {
                style: 'currency',
                currency: 'USD',
                maximumFractionDigits: 2
            }).format(valor || 0);
        }

        function generarId() {
            return Date.now() + Math.floor(Math.random() * 1000);
        }

        function escaparHTML(texto) {
            const div = document.createElement('div');
            div.textContent = texto;
            return div.innerHTML;
        }

        function normalizarTexto(texto) {
            return String(texto || '').trim().toLowerCase();
        }

        function obtenerProductoPorId(id) {
            return estado.productos.find(producto => producto.id === id);
        }

        function obtenerClientePorId(id) {
            return estado.clientes.find(cliente => cliente.id === id);
        }

        function obtenerStockReservado(productoId) {
            return ventaTemporal
                .filter(item => item.productoId === productoId)
                .reduce((total, item) => total + item.cantidad, 0);
        }

        function limpiarFormularioProducto() {
            edicion.productoId = null;
            elementos.productoNombre.value = '';
            elementos.productoPrecio.value = '';
            elementos.productoStock.value = '';
            elementos.productoCategoria.value = '';
            elementos.btnGuardarProducto.textContent = 'Guardar producto';
        }

        function limpiarFormularioCliente() {
            edicion.clienteId = null;
            elementos.clienteNombre.value = '';
            elementos.clienteTelefono.value = '';
            elementos.clienteCorreo.value = '';
            elementos.btnGuardarCliente.textContent = 'Guardar cliente';
        }

        function validarProducto({ nombre, precio, stock, categoria }) {
            if (!nombre) {
                return 'El nombre del producto es obligatorio.';
            }

            if (!categoria) {
                return 'La categoría del producto es obligatoria.';
            }

            if (Number.isNaN(precio) || precio <= 0) {
                return 'El precio debe ser un número mayor que cero.';
            }

            if (!Number.isInteger(stock) || stock < 0) {
                return 'El stock debe ser un número entero igual o mayor que cero.';
            }

            return '';
        }

        function validarCliente({ nombre, telefono, correo }) {
            if (!nombre) {
                return 'El nombre del cliente es obligatorio.';
            }

            if (!telefono) {
                return 'El teléfono del cliente es obligatorio.';
            }

            if (correo && !correo.includes('@')) {
                return 'El correo electrónico no tiene un formato válido.';
            }

            return '';
        }

        function guardarProducto() {
            const datos = {
                nombre: normalizarTexto(elementos.productoNombre.value),
                precio: Number.parseFloat(elementos.productoPrecio.value),
                stock: Number.parseInt(elementos.productoStock.value, 10),
                categoria: normalizarTexto(elementos.productoCategoria.value)
            };

            const mensajeValidacion = validarProducto(datos);
            if (mensajeValidacion) {
                mostrarMensaje(mensajeValidacion, 'error');
                return;
            }

            const producto = {
                id: edicion.productoId || generarId(),
                nombre: datos.nombre,
                precio: datos.precio,
                stock: datos.stock,
                categoria: datos.categoria,
                fecha: new Date().toLocaleString('es-ES')
            };

            if (edicion.productoId) {
                const indice = estado.productos.findIndex(item => item.id === edicion.productoId);
                estado.productos[indice] = producto;
                mostrarMensaje('Producto actualizado correctamente.', 'success');
            } else {
                estado.productos.unshift(producto);
                mostrarMensaje('Producto registrado correctamente.', 'success');
            }

            guardarDatos();
            limpiarFormularioProducto();
            renderizarAplicacion();
        }

        function editarProducto(id) {
            const producto = obtenerProductoPorId(id);
            if (!producto) {
                return;
            }

            edicion.productoId = id;
            elementos.productoNombre.value = producto.nombre;
            elementos.productoPrecio.value = producto.precio;
            elementos.productoStock.value = producto.stock;
            elementos.productoCategoria.value = producto.categoria;
            elementos.btnGuardarProducto.textContent = 'Actualizar producto';
            cambiarVista('productos');
        }

        function eliminarProducto(id) {
            if (!confirm('¿Eliminar este producto?')) {
                return;
            }

            estado.productos = estado.productos.filter(producto => producto.id !== id);
            guardarDatos();
            renderizarAplicacion();
            mostrarMensaje('Producto eliminado.', 'success');
        }

        function guardarCliente() {
            const datos = {
                nombre: normalizarTexto(elementos.clienteNombre.value),
                telefono: normalizarTexto(elementos.clienteTelefono.value),
                correo: normalizarTexto(elementos.clienteCorreo.value)
            };

            const mensajeValidacion = validarCliente(datos);
            if (mensajeValidacion) {
                mostrarMensaje(mensajeValidacion, 'error');
                return;
            }

            const cliente = {
                id: edicion.clienteId || generarId(),
                nombre: datos.nombre,
                telefono: datos.telefono,
                correo: datos.correo,
                fecha: new Date().toLocaleString('es-ES')
            };

            if (edicion.clienteId) {
                const indice = estado.clientes.findIndex(item => item.id === edicion.clienteId);
                estado.clientes[indice] = cliente;
                mostrarMensaje('Cliente actualizado correctamente.', 'success');
            } else {
                estado.clientes.unshift(cliente);
                mostrarMensaje('Cliente registrado correctamente.', 'success');
            }

            guardarDatos();
            limpiarFormularioCliente();
            renderizarAplicacion();
        }

        function editarCliente(id) {
            const cliente = obtenerClientePorId(id);
            if (!cliente) {
                return;
            }

            edicion.clienteId = id;
            elementos.clienteNombre.value = cliente.nombre;
            elementos.clienteTelefono.value = cliente.telefono;
            elementos.clienteCorreo.value = cliente.correo;
            elementos.btnGuardarCliente.textContent = 'Actualizar cliente';
            cambiarVista('clientes');
        }

        function eliminarCliente(id) {
            if (!confirm('¿Eliminar este cliente?')) {
                return;
            }

            estado.clientes = estado.clientes.filter(cliente => cliente.id !== id);
            guardarDatos();
            renderizarAplicacion();
            mostrarMensaje('Cliente eliminado.', 'success');
        }

        function renderizarDashboard() {
            const totalProductos = estado.productos.length;
            const totalClientes = estado.clientes.length;
            const totalVentas = estado.ventas.length;
            const totalIngresos = estado.ventas.reduce((suma, venta) => suma + venta.total, 0);
            const stockBajo = estado.productos.filter(producto => producto.stock <= 5).slice(0, 5);
            const ventasRecientes = [...estado.ventas].slice(0, 5);

            elementos.resumenProductos.textContent = totalProductos;
            elementos.resumenClientes.textContent = totalClientes;
            elementos.resumenVentas.textContent = totalVentas;
            elementos.resumenIngresos.textContent = formatearMoneda(totalIngresos);

            elementos.dashboardStockBajo.innerHTML = renderizarListado(
                stockBajo,
                'No hay productos con stock bajo.',
                producto => `
                    <div class="registro-item">
                        <div class="registro-contenido">
                            <div class="registro-titulo">${escaparHTML(producto.nombre)}</div>
                            <div class="registro-meta">
                                <span>Categoría: ${escaparHTML(producto.categoria)}</span>
                                <span class="estado-bajo">Stock: ${producto.stock}</span>
                            </div>
                        </div>
                    </div>
                `
            );

            elementos.dashboardVentasRecientes.innerHTML = renderizarListado(
                ventasRecientes,
                'Todavía no hay ventas registradas.',
                venta => `
                    <div class="registro-item">
                        <div class="registro-contenido">
                            <div class="registro-titulo">Venta #${venta.id}</div>
                            <div class="registro-meta">
                                <span>Cliente: ${escaparHTML(venta.clienteNombre)}</span>
                                <span>Productos: ${venta.items.length}</span>
                                <span>Total: ${formatearMoneda(venta.total)}</span>
                            </div>
                        </div>
                    </div>
                `
            );
        }

        function renderizarProductos() {
            const productosFiltrados = estado.productos.filter(producto => {
                const textoBusqueda = `${producto.nombre} ${producto.categoria} ${producto.stock}`.toLowerCase();
                return textoBusqueda.includes(filtroBusqueda.productos);
            });

            elementos.listaProductos.innerHTML = renderizarListado(
                productosFiltrados,
                'No hay productos registrados todavía.',
                producto => `
                    <div class="registro-item">
                        <div class="registro-contenido">
                            <div class="registro-titulo">${escaparHTML(producto.nombre)}</div>
                            <div class="registro-meta">
                                <span>Precio: ${formatearMoneda(producto.precio)}</span>
                                <span>Stock: <strong class="${producto.stock <= 5 ? 'estado-bajo' : 'estado-ok'}">${producto.stock}</strong></span>
                                <span>Categoría: ${escaparHTML(producto.categoria)}</span>
                            </div>
                        </div>
                        <div class="registro-acciones">
                            <button class="btn-editar" onclick="editarProducto(${producto.id})">Editar</button>
                            <button class="btn-eliminar" onclick="eliminarProducto(${producto.id})">Eliminar</button>
                        </div>
                    </div>
                `
            );
        }

        function renderizarClientes() {
            const clientesFiltrados = estado.clientes.filter(cliente => {
                const textoBusqueda = `${cliente.nombre} ${cliente.telefono} ${cliente.correo}`.toLowerCase();
                return textoBusqueda.includes(filtroBusqueda.clientes);
            });

            elementos.listaClientes.innerHTML = renderizarListado(
                clientesFiltrados,
                'No hay clientes registrados todavía.',
                cliente => `
                    <div class="registro-item">
                        <div class="registro-contenido">
                            <div class="registro-titulo">${escaparHTML(cliente.nombre)}</div>
                            <div class="registro-meta">
                                <span>Teléfono: ${escaparHTML(cliente.telefono)}</span>
                                <span>Correo: ${escaparHTML(cliente.correo || 'No registrado')}</span>
                            </div>
                        </div>
                        <div class="registro-acciones">
                            <button class="btn-editar" onclick="editarCliente(${cliente.id})">Editar</button>
                            <button class="btn-eliminar" onclick="eliminarCliente(${cliente.id})">Eliminar</button>
                        </div>
                    </div>
                `
            );
        }

        function renderizarSelectsVenta() {
            const clienteOpciones = estado.clientes.length
                ? estado.clientes.map(cliente => `<option value="${cliente.id}">${escaparHTML(cliente.nombre)}</option>`).join('')
                : '<option value="">No hay clientes disponibles</option>';

            const productoOpciones = estado.productos.length
                ? estado.productos.map(producto => `<option value="${producto.id}">${escaparHTML(producto.nombre)} | Stock: ${producto.stock}</option>`).join('')
                : '<option value="">No hay productos disponibles</option>';

            elementos.ventaCliente.innerHTML = clienteOpciones;
            elementos.ventaProducto.innerHTML = productoOpciones;

            elementos.btnAgregarDetalleVenta.disabled = !estado.clientes.length || !estado.productos.length;
            elementos.btnProcesarVenta.disabled = ventaTemporal.length === 0;
        }

        function agregarDetalleVenta() {
            const clienteId = Number.parseInt(elementos.ventaCliente.value, 10);
            const productoId = Number.parseInt(elementos.ventaProducto.value, 10);
            const cantidad = Number.parseInt(elementos.ventaCantidad.value, 10);

            if (!clienteId) {
                mostrarMensaje('Selecciona un cliente para la venta.', 'error');
                return;
            }

            if (!productoId) {
                mostrarMensaje('Selecciona un producto.', 'error');
                return;
            }

            if (!Number.isInteger(cantidad) || cantidad <= 0) {
                mostrarMensaje('La cantidad debe ser un número entero mayor que cero.', 'error');
                return;
            }

            const cliente = obtenerClientePorId(clienteId);
            const producto = obtenerProductoPorId(productoId);

            if (!cliente || !producto) {
                mostrarMensaje('No se encontró el cliente o el producto seleccionado.', 'error');
                return;
            }

            const cantidadReservada = obtenerStockReservado(productoId);
            const stockDisponible = producto.stock - cantidadReservada;

            if (cantidad > stockDisponible) {
                mostrarMensaje(`Stock insuficiente. Disponible: ${stockDisponible}.`, 'error');
                return;
            }

            const itemExistente = ventaTemporal.find(item => item.productoId === productoId);
            if (itemExistente) {
                itemExistente.cantidad += cantidad;
            } else {
                ventaTemporal.push({
                    productoId,
                    nombre: producto.nombre,
                    cantidad,
                    precioUnitario: producto.precio
                });
            }

            elementos.ventaCantidad.value = '';
            mostrarMensaje('Producto agregado al detalle de la venta.', 'success');
            renderizarDetalleVenta();
            renderizarSelectsVenta();
        }

        function quitarDetalleVenta(productoId) {
            const indice = ventaTemporal.findIndex(item => item.productoId === productoId);
            if (indice !== -1) {
                ventaTemporal.splice(indice, 1);
                renderizarDetalleVenta();
                renderizarSelectsVenta();
            }
        }

        function renderizarDetalleVenta() {
            const totalActual = ventaTemporal.reduce((suma, item) => suma + item.cantidad * item.precioUnitario, 0);
            elementos.totalVentaActual.textContent = `Total actual: ${formatearMoneda(totalActual)}`;

            elementos.listaDetalleVenta.innerHTML = renderizarListado(
                ventaTemporal,
                'Agrega productos al detalle para procesar la venta.',
                item => `
                    <div class="registro-item">
                        <div class="registro-contenido">
                            <div class="registro-titulo">${escaparHTML(item.nombre)}</div>
                            <div class="registro-meta">
                                <span>Cantidad: ${item.cantidad}</span>
                                <span>Precio: ${formatearMoneda(item.precioUnitario)}</span>
                                <span>Subtotal: ${formatearMoneda(item.cantidad * item.precioUnitario)}</span>
                            </div>
                        </div>
                        <div class="registro-acciones">
                            <button class="btn-eliminar" onclick="quitarDetalleVenta(${item.productoId})">Quitar</button>
                        </div>
                    </div>
                `
            );
        }

        function procesarVenta() {
            const clienteId = Number.parseInt(elementos.ventaCliente.value, 10);

            if (!clienteId) {
                mostrarMensaje('Selecciona un cliente para procesar la venta.', 'error');
                return;
            }

            if (ventaTemporal.length === 0) {
                mostrarMensaje('Agrega al menos un producto al detalle de la venta.', 'error');
                return;
            }

            const cliente = obtenerClientePorId(clienteId);
            if (!cliente) {
                mostrarMensaje('No se encontró el cliente seleccionado.', 'error');
                return;
            }

            for (const item of ventaTemporal) {
                const producto = obtenerProductoPorId(item.productoId);
                if (!producto) {
                    mostrarMensaje(`El producto ${item.nombre} ya no existe.`, 'error');
                    return;
                }

                if (item.cantidad > producto.stock) {
                    mostrarMensaje(`Stock insuficiente para ${producto.nombre}.`, 'error');
                    return;
                }
            }

            const total = ventaTemporal.reduce((suma, item) => suma + item.cantidad * item.precioUnitario, 0);
            const venta = {
                id: generarId(),
                clienteId: cliente.id,
                clienteNombre: cliente.nombre,
                items: ventaTemporal.map(item => ({ ...item })),
                total,
                fecha: new Date().toLocaleString('es-ES')
            };

            ventaTemporal.forEach(item => {
                const producto = obtenerProductoPorId(item.productoId);
                producto.stock -= item.cantidad;
            });

            estado.ventas.unshift(venta);
            ventaTemporal.length = 0;
            guardarDatos();
            renderizarAplicacion();
            mostrarMensaje('Venta procesada y stock actualizado correctamente.', 'success');
        }

        function renderizarVentas() {
            const ventasFiltradas = estado.ventas.filter(venta => {
                const textoBusqueda = `${venta.id} ${venta.clienteNombre} ${venta.fecha} ${venta.items.map(item => item.nombre).join(' ')}`.toLowerCase();
                return textoBusqueda.includes(filtroBusqueda.ventas);
            });

            elementos.listaVentas.innerHTML = renderizarListado(
                ventasFiltradas,
                'Todavía no hay ventas registradas.',
                venta => `
                    <div class="registro-item">
                        <div class="registro-contenido">
                            <div class="registro-titulo">Venta #${venta.id}</div>
                            <div class="registro-meta">
                                <span>Cliente: ${escaparHTML(venta.clienteNombre)}</span>
                                <span>Fecha: ${escaparHTML(venta.fecha)}</span>
                                <span>Total: ${formatearMoneda(venta.total)}</span>
                            </div>
                            <div class="registro-meta">
                                ${venta.items.map(item => `<span>${escaparHTML(item.nombre)} x${item.cantidad}</span>`).join('')}
                            </div>
                        </div>
                    </div>
                `
            );

            renderizarDetalleVenta();
        }

        function renderizarReportes() {
            const ingresos = estado.ventas.reduce((suma, venta) => suma + venta.total, 0);
            const cantidadVentas = estado.ventas.length;
            const stockBajo = estado.productos.filter(producto => producto.stock <= 5).sort((a, b) => a.stock - b.stock);
            const ticketPromedio = cantidadVentas ? ingresos / cantidadVentas : 0;

            elementos.reporteCantidadVentas.textContent = cantidadVentas;
            elementos.reporteIngresos.textContent = formatearMoneda(ingresos);
            elementos.reporteStockBajo.textContent = stockBajo.length;
            elementos.reporteTicketPromedio.textContent = formatearMoneda(ticketPromedio);

            elementos.listaStockBajo.innerHTML = renderizarListado(
                stockBajo.slice(0, 10),
                'No hay productos con stock bajo.',
                producto => `
                    <div class="registro-item">
                        <div class="registro-contenido">
                            <div class="registro-titulo">${escaparHTML(producto.nombre)}</div>
                            <div class="registro-meta">
                                <span>Categoría: ${escaparHTML(producto.categoria)}</span>
                                <span class="estado-bajo">Stock: ${producto.stock}</span>
                            </div>
                        </div>
                    </div>
                `
            );

            const ventasFiltradas = estado.ventas.filter(venta => {
                const textoBusqueda = `${venta.id} ${venta.clienteNombre} ${venta.fecha} ${venta.items.map(item => item.nombre).join(' ')}`.toLowerCase();
                return textoBusqueda.includes(filtroBusqueda.ventas);
            });

            elementos.listaHistorialVentas.innerHTML = renderizarListado(
                ventasFiltradas,
                'No hay ventas para mostrar en el historial.',
                venta => `
                    <div class="registro-item">
                        <div class="registro-contenido">
                            <div class="registro-titulo">Venta #${venta.id}</div>
                            <div class="registro-meta">
                                <span>Cliente: ${escaparHTML(venta.clienteNombre)}</span>
                                <span>Fecha: ${escaparHTML(venta.fecha)}</span>
                                <span>Total: ${formatearMoneda(venta.total)}</span>
                            </div>
                            <div class="registro-meta">
                                ${venta.items.map(item => `<span>${escaparHTML(item.nombre)} x${item.cantidad}</span>`).join('')}
                            </div>
                        </div>
                    </div>
                `
            );
        }

        function renderizarListado(elementosLista, mensajeVacio, renderItem) {
            if (!elementosLista.length) {
                return `<div class="empty-state">${mensajeVacio}</div>`;
            }

            return elementosLista.map(renderItem).join('');
        }

        function exportarJSON() {
            const contenido = JSON.stringify(estado, null, 2);
            const blob = new Blob([contenido], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const enlace = document.createElement('a');

            enlace.href = url;
            enlace.download = 'gestion-ventas-clientes.json';
            document.body.appendChild(enlace);
            enlace.click();
            enlace.remove();
            URL.revokeObjectURL(url);

            mostrarMensaje('Exportación JSON generada correctamente.', 'success');
        }

        window.editarProducto = editarProducto;
        window.eliminarProducto = eliminarProducto;
        window.editarCliente = editarCliente;
        window.eliminarCliente = eliminarCliente;
        window.quitarDetalleVenta = quitarDetalleVenta;