import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import connectDB from './config/db.js';
import { Invitado } from './models/invitado.js';
import { generarExcel } from './services/excel.js';

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

// VALIDACIÓN DE CONTRASEÑA ADMIN
function validarAdmin(req, res, next) {
    const { password } = req.body;

    if (
        !process.env.ADMIN_PASSWORD ||
        password !== process.env.ADMIN_PASSWORD
    ) {
        return res.status(401).json({
            success: false,
            error: 'Contraseña incorrecta'
        });
    }

    next();
}

// HEALTH CHECK
app.get('/health', (req, res) => {
    res.status(200).json({
        success: true,
        status: 'online'
    });
});

// API: RECIBIR CONFIRMACIONES
app.post('/api/confirmar', async (req, res) => {
    try {
        const {
            nombre,
            tomaAlcohol,
            problemasComida
        } = req.body;

        const acompanante =
            req.body.acompanante ??
            req.body.acompañante;

        const nuevoInvitado = new Invitado({
            nombre,
            acompanante,
            tomaAlcohol,
            problemasComida
        });

        await nuevoInvitado.save();

        res.status(201).json({
            success: true,
            message: 'Asistencia registrada correctamente.'
        });

    } catch (error) {
        console.error(
            'Error registrando invitado:',
            error.message
        );

        res.status(400).json({
            success: false,
            error: error.message
        });
    }
});

// API: PANEL ADMIN
app.post(
    '/api/admin/invitados',
    validarAdmin,
    async (req, res) => {
        try {
            const lista = await Invitado.find()
                .sort({
                    fechaRegistro: -1,
                    fecha: -1
                })
                .lean();

            res.json({
                success: true,
                invitados: lista
            });

        } catch (error) {
            res.status(500).json({
                success: false,
                error: error.message
            });
        }
    }
);

// API: DESCARGAR EXCEL
app.post(
    '/api/admin/excel',
    validarAdmin,
    async (req, res) => {
        try {
            const invitados = await Invitado.find()
                .sort({
                    fechaRegistro: -1,
                    fecha: -1
                })
                .lean();

            const buffer = await generarExcel(invitados);

            res.setHeader(
                'Content-Type',
                'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
            );

            res.setHeader(
                'Content-Disposition',
                'attachment; filename="Invitados-Leandro.xlsx"'
            );

            res.send(Buffer.from(buffer));

        } catch (error) {
            console.error(
                'Error generando Excel:',
                error.message
            );

            res.status(500).json({
                success: false,
                error: error.message
            });
        }
    }
);

// INICIO DEL SERVIDOR
const PORT = process.env.PORT || 5000;

async function startServer() {
    try {
        await connectDB();

        app.listen(PORT, () => {
            console.log(
                `🚀 Servidor backend corriendo en puerto ${PORT}`
            );
        });

    } catch (error) {
        console.error(
            '❌ Error iniciando el servidor:',
            error.message
        );

        process.exit(1);
    }
}

startServer();
