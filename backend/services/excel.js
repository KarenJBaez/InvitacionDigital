import ExcelJS from 'exceljs';

export async function generarExcel(invitados) {

    const workbook = new ExcelJS.Workbook();

    const sheet = workbook.addWorksheet('Invitados');

    sheet.columns = [
        {
            header: 'Nombre',
            key: 'nombre',
            width: 30
        },
        {
            header: 'Acompañante',
            key: 'acompanante',
            width: 18
        },
        {
            header: 'Toma alcohol',
            key: 'tomaAlcohol',
            width: 18
        },
        {
            header: 'Restricciones',
            key: 'problemasComida',
            width: 35
        },
        {
            header: 'Fecha registro',
            key: 'fecha',
            width: 25
        }
    ];

    // ESTILO DEL ENCABEZADO
    sheet.getRow(1).font = {
        bold: true,
        color: { argb: 'FFFFFFFF' }
    };

    sheet.getRow(1).fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FF202020' }
    };

    sheet.getRow(1).height = 25;

    sheet.getRow(1).alignment = {
        vertical: 'middle',
        horizontal: 'center'
    };

    // FIJAR ENCABEZADO
    sheet.views = [
        {
            state: 'frozen',
            ySplit: 1
        }
    ];

    // AGREGAR INVITADOS
    for (const invitado of invitados) {

        const fechaOriginal =
            invitado.fechaRegistro ??
            invitado.fecha ??
            invitado.createdAt;

        const fecha = fechaOriginal
            ? new Date(fechaOriginal)
            : null;

        const fechaFormateada =
            fecha && !isNaN(fecha.getTime())
                ? fecha.toLocaleString('es-AR', {
                    timeZone: 'America/Argentina/Buenos_Aires'
                })
                : 'Sin registro';

        sheet.addRow({
            nombre: invitado.nombre,
            acompanante:
                invitado.acompanante ??
                invitado.acompañante ??
                'Sin especificar',
            tomaAlcohol: invitado.tomaAlcohol,
            problemasComida:
                invitado.problemasComida || 'Ninguna',
            fecha: fechaFormateada
        });
    }

    // FILTROS
    sheet.autoFilter = 'A1:E1';

    // GENERAR ARCHIVO EN MEMORIA
    return await workbook.xlsx.writeBuffer();
}
