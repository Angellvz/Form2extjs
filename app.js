Ext.onReady(function(){
    Ext.QuickTips.init();
    // Se crean los modelos
    Ext.define('Venta', {
        extend: 'Ext.data.Model',
        fields: ['ven_ide','ven_ser','ven_num','ven_cli','ven_mon']
    });
    Ext.define('Detalle', {
        extend: 'Ext.data.Model',
        fields: ['v_d_ide','ven_ide','v_d_pro','v_d_uni','v_d_can','v_d_tot','est_ado']
    });

    //Se crean los stores
    var storeVenta = Ext.create('Ext.data.Store',{
        model: 'Venta',
        proxy: {
            type: 'ajax',
            url: 'php/listar_venta.php',
            reader: { type:'json', root:'data' }
        },
        autoLoad: true
    });

    var storeDetalle = Ext.create('Ext.data.Store',{
        model: 'Detalle',
        proxy: {
            type: 'ajax',
            url: 'php/listar_detalle.php',
            reader: { type:'json', root:'data' }
        },
        autoLoad: false
    });

    //creacion del formulario cabecera
    var formCabecera = Ext.create('Ext.form.Panel',{
        bodyPadding: 10,
        defaults: { anchor: '100%', labelWidth: 80 },
        items: [
            { xtype:'hiddenfield', name:'ven_ide', value:0 },
            { xtype:'textfield', fieldLabel:'Serie', name:'ven_ser', allowBlank:false, maxLength: 5,  enforceMaxLength: true},
            { xtype:'textfield', fieldLabel:'Numero', name:'ven_num', allowBlank:false },
            { xtype:'textfield', fieldLabel:'Cliente', name:'ven_cli', allowBlank:false },
            { xtype:'numberfield', fieldLabel:'Monto', name:'ven_mon', allowBlank:false }
        ]
    });

    var ventaWindow = Ext.create('Ext.window.Window',{
        title: 'Venta - Cabecera',
        width: 420,
        modal: true,
        closeAction: 'hide',
        layout: 'fit',
        items: [ formCabecera ],
        buttons: [
            {
                text: 'Guardar',
                handler: function(){
                    var f = formCabecera.getForm();
                    if (!f.isValid()){ Ext.Msg.alert('Error','Completa los campos'); return; }

                    f.submit({
                        url: 'php/guardar_venta.php',
                        success: function(form, action){
                            var ven = action.result && action.result.ven_ide ? action.result.ven_ide : form.findField('ven_ide').getValue();
                            form.findField('ven_ide').setValue(ven);
                            currentEditingVentaId = ven;
                            storeVenta.load();
                            Ext.Msg.alert('OK','Venta guardada');
                            ventaWindow.hide();
                        },
                        failure: function(form, action){
                            Ext.Msg.alert('Error','No se pudo guardar');
                        }
                    });
                }
            },
            {
                text: 'Cancelar',
                handler: function(){ ventaWindow.hide(); }
            }
        ]
    });

    //form-ventana-crud de los detalles al seleccionar la venta
    var storeDetalleWin = Ext.create('Ext.data.Store',{
        model: 'Detalle',
        proxy: {
            type: 'ajax',
            url: 'php/listar_detalle.php',
            reader: { type:'json', root:'data' }
        },
        autoLoad: false
    });

    var rowEditing = Ext.create('Ext.grid.plugin.RowEditing',{ clicksToEdit: 1 });

    var gridDetalleWin = Ext.create('Ext.grid.Panel',{
        title: 'Detalles',
        store: storeDetalleWin,
        height: 340,
        columns: [
            { header:'ID', dataIndex:'v_d_ide', width:60 },
            { header:'Producto', dataIndex:'v_d_pro', flex:2, editor: { xtype:'textfield' } },
            { header:'Precio', dataIndex:'v_d_uni', width:120, editor: { xtype:'numberfield', decimalPrecision:2 } },
            { header:'Cantidad', dataIndex:'v_d_can', width:120, editor: { xtype:'numberfield', decimalPrecision:2 } },
            { header:'Total', dataIndex:'v_d_tot', width:120, renderer: Ext.util.Format.numberRenderer('0.00') }
        ],
        tbar: [
            { 
                text:'Agregar Detalle', 
                handler: function(){
                    var rec = Ext.create('Detalle', { 
                        v_d_ide:0, 
                        ven_ide: currentEditingVentaId,  
                        v_d_pro:'', 
                        v_d_uni:0, 
                        v_d_can:0, 
                        v_d_tot:0, 
                        est_ado:1 
                    });
                    storeDetalleWin.insert(0, rec);
                    rowEditing.startEdit(rec, 1);
                }
            },
            { 
                text:'Eliminar Detalle', 
                handler: function(){
                    var sel = gridDetalleWin.getSelectionModel().getSelection()[0];
                    if (!sel){ Ext.Msg.alert('Atencion','Selecciona Detalle'); return; }
                    Ext.Msg.confirm('Confirmar','Eliminar detalle?', function(btn){
                        if (btn !== 'yes') return;
                        Ext.Ajax.request({
                            url: 'php/detalle_delete.php',
                            method: 'POST',
                            params: { v_d_ide: sel.get('v_d_ide') },
                            success: function(){
                                storeDetalleWin.load({ params: { ven_ide: currentEditingVentaId } });
                                storeDetalle.load({ params: { ven_ide: currentEditingVentaId } });
                                // recalcAndSaveVentaTotal();
                            },
                            failure: function(){ Ext.Msg.alert('Error','No se pudo eliminar'); }
                        });
                    });
                }
            },
            '->'
        ],
        plugins: [ rowEditing ]
    });

        var detailsWindow = Ext.create('Ext.window.Window',{
        title: 'Administrar Detalles',
        width: 720,
        modal: true,
        closeAction: 'hide',
        layout: 'fit',
        items: [ gridDetalleWin ],
        buttons: [
            { 
                text: 'Guardar', 
                handler: function(){

                    var ven = currentEditingVentaId;
                    if (!ven){ Ext.Msg.alert('Atencion','No hay ventas seleccionada'); return; }

                    var toSave = [];
                    storeDetalleWin.each(function(rec){
                        if (parseInt(rec.get('est_ado')) === 0) return;

                        var uni = parseFloat(rec.get('v_d_uni')) || 0;
                        var can = parseFloat(rec.get('v_d_can')) || 0;
                        var tot = uni * can;

                        rec.set('v_d_tot', tot);
                        toSave.push(Ext.apply({}, rec.data, { ven_ide: ven }));
                    });

                    if (toSave.length === 0){
                        Ext.Msg.alert('Info','No hay cambios');
                        return;
                    }

                    var i = 0;
                    function saveNext(){
                        if (i >= toSave.length){
                            storeDetalleWin.load({ params:{ ven_ide: ven }});
                            storeDetalle.load({ params:{ ven_ide: ven }});
                            Ext.Msg.alert('OK','Detalles guardados');
                            return;
                        }

                        var d = toSave[i];
                        Ext.Ajax.request({
                            url: 'php/guardar_detalle.php',
                            method: 'POST',
                            params: {
                                v_d_ide: d.v_d_ide || 0,
                                ven_ide: d.ven_ide,
                                v_d_pro: d.v_d_pro,
                                v_d_uni: d.v_d_uni,
                                v_d_can: d.v_d_can
                            },
                            success: function(){ i++; saveNext(); },
                            failure: function(){ Ext.Msg.alert('Error','Error guardando'); }
                        });
                    }

                    saveNext();
                }
            }
        ]
    });

    //Fun para abrir ventanas y permitir editar o crear ventas y sus detalles
    var currentEditingVentaId = null;

    function openVentaWindow(mode, record){
        formCabecera.getForm().reset();
        formCabecera.getForm().findField('ven_ide').setValue(0);
        if (mode === 'new'){
            ventaWindow.setTitle('Nueva Venta');
            ventaWindow.show();
            currentEditingVentaId = null;
        } else {
            ventaWindow.setTitle('Modificar Venta');
            formCabecera.getForm().setValues(record.data);
            ventaWindow.show();
            currentEditingVentaId = record.get('ven_ide');
        }
    }

    function openDetailsWindow(ven_ide){
        currentEditingVentaId = ven_ide;
        storeDetalleWin.load({ params: { ven_ide: ven_ide } });
        detailsWindow.show();
    }

    //Primer Grid de Venta
    var gridCabecera = Ext.create('Ext.grid.Panel',{
        title: 'Ventas',
        region: 'north',
        height: '50%',
        store: storeVenta,
        tbar: [
            { text: 'Nuevo', handler: function(){
                openVentaWindow('new');
            }},
            { text: 'Modificar', handler: function(){
                var sel = gridCabecera.getSelectionModel().getSelection()[0];
                if (!sel){ Ext.Msg.alert('Atencion','Selecciona una venta'); return; }
                openVentaWindow('edit', sel);
            }},
            { text: 'Gestionar Detalles', handler: function(){
                var sel = gridCabecera.getSelectionModel().getSelection()[0];
                if (!sel){ Ext.Msg.alert('Atencion','Selecciona una venta'); return; }
                openDetailsWindow(sel.get('ven_ide'));
            }},
            { text: 'Eliminar', handler: function(){
                var sel = gridCabecera.getSelectionModel().getSelection()[0];
                if (!sel){ Ext.Msg.alert('Atencion','Selecciona una venta'); return; }
                Ext.Msg.confirm('Confirmar','Anular venta?', function(btn){
                    if (btn !== 'yes') return;
                    Ext.Ajax.request({
                        url: 'php/eliminar_venta.php',
                        method: 'POST',
                        params: { ven_ide: sel.get('ven_ide') },
                        success: function(){
                            Ext.Msg.alert('OK','Venta anulada');
                            storeVenta.load();
                            storeDetalle.removeAll();
                        },
                        failure: function(){ Ext.Msg.alert('Error','No se pudo anular la venta'); }
                    });
                });
            }},
            '->',
            {
                xtype: 'textfield',
                emptyText: 'Buscar cliente.',
                width: 220,
                listeners: {
                    change: function(field, val){
                        storeVenta.clearFilter(true);
                        if (val) {
                            var v = val.toLowerCase();
                            storeVenta.filterBy(function(rec){
                                return String(rec.get('ven_cli')).toLowerCase().indexOf(v) !== -1;
                            });
                        }
                    }
                }
            }
        ],
        columns: [
            { header:'ID', dataIndex:'ven_ide', width:60 },
            { header:'Serie', dataIndex:'ven_ser', width:80 },
            { header:'Numero', dataIndex:'ven_num', flex:1 },
            { header:'Cliente', dataIndex:'ven_cli', flex:1.5 },
            { header:'Monto', dataIndex:'ven_mon', width:120}
        ],
        listeners: {
            select: function(grid, record){
                storeDetalle.load({ params: { ven_ide: record.get('ven_ide') } });
            }
        }
    });

    //Segundo grid de los detalles de la venta
    var gridDetalle = Ext.create('Ext.grid.Panel',{
        title: 'Detalle (venta seleccionada)',
        region: 'center',
        store: storeDetalle,
        columns: [
            { header:'ID', dataIndex:'v_d_ide', width:60 },
            { header:'Producto', dataIndex:'v_d_pro', flex:2 },
            { header:'Precio', dataIndex:'v_d_uni', width:120, renderer: Ext.util.Format.numberRenderer('0.00') },
            { header:'Cantidad', dataIndex:'v_d_can', width:120, renderer: Ext.util.Format.numberRenderer('0.00') },
            { header:'Total', dataIndex:'v_d_tot', width:120, renderer: Ext.util.Format.numberRenderer('0.00') }
        ]
    });

    // Crea el ViewPort que muestra los dos grids
    Ext.create('Ext.container.Viewport',{
        layout: 'border',
        items: [
            gridCabecera,
            gridDetalle
        ]
    });

});
