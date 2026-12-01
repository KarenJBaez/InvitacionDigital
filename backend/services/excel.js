
import ExcelJS from 'exceljs';

export async function generarExcel(invitados) {
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet('Invitados');

    sheet.columns = [
        { header: 'Nombre', key: 'nombre', width: 30 },
        { header: 'Acompañante', key: 'acompanante', width: 18 },
        { header: 'Toma alcohol', key: 'tomaAlcohol', width: 18 },
        { header: 'Restricciones', key: 'problemasComida', width: 35 },
        { header: 'Fecha registro', key: 'fecha', width: 25 }
    ];

    sheet.getRow(1).font = {
        bold: true,
        color: { argb: 'FFFFFFFF' }
    };

    sheet.getRow(1).fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FF202020' }
    };

    sheet.views = [
        { state: 'frozen', ySplit: 1 }
    ];

    for (const invitado of invitados) {
        sheet.addRow({
            nombre: invitado.nombre,
            acompanante: invitado.acompanante,
            tomaAlcohol: invitado.tomaAlcohol,
            problemasComida: invitado.problemasComida || 'Ninguna',
            fecha: new Date(
                invitado.fechaRegistro || Date.now()
            ).toLocaleString('es-AR', {
                timeZone: 'America/Argentina/Buenos_Aires'
            })
        });
    }

    return await workbook.xlsx.writeBuffer();
}
