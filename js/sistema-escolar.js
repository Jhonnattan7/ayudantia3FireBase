
import { db } from "./base-datos.js";

import {
  collection, 
  getDocs, 
  query, 
  orderBy, 
} from "https://www.gstatic.com/firebasejs/12.4.0/firebase-firestore.js";


const alumnosCollection = collection(db, "alumnos"); 
const materiasCollection = collection(db, "materias"); 
const notasCollection = collection(db, "notas"); 


async function obtenerAlumnos() {
  // Crear una consulta ordenada
  const q = query(alumnosCollection, orderBy("nombre"));

  // Ejecutar la consulta
  const snapshot = await getDocs(q);
  const result = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
  console.log("obtenerAlumnos -> total:", result.length, result);
  return result;
}

// Obtener todas las materias ordenadas por nombre
async function obtenerMaterias() {
  const q = query(materiasCollection, orderBy("nombre"));
  const snapshot = await getDocs(q);
  const result = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
  console.log("obtenerMaterias -> total:", result.length, result);
  return result;
}

// Obtener todas las notas (sin ordenar)
async function obtenerNotas() {
  const snapshot = await getDocs(notasCollection);
  const result = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
  console.log("obtenerNotas -> total:", result.length, result);
  return result;
}

function obtenerClaseNota(nota) {
  // Aceptar nota como string o número y convertir a escala 0-100 si viene en 0-10
  const n = Number(nota);
  if (isNaN(n)) return "bajo";
  // Si la nota está en escala 0-10 (ej: 8.8) la convertimos a 0-100
  const score = n <= 10 ? n * 10 : n;

  if (score >= 90) return "excelente"; // Verde
  if (score >= 80) return "bueno"; // Azul
  if (score >= 70) return "regular"; // Amarillo
  return "bajo"; // Rojo
}

async function mostrarAlumnos() {
  try {
    
    const alumnos = await obtenerAlumnos();

    
    const container = document.getElementById("alumnosList");

    
    if (alumnos.length === 0) {
      container.innerHTML =
        '<div class="empty-state"><div class="icon">👨‍🎓</div><p>No hay alumnos registrados</p></div>';
      return;
    }

   
    container.innerHTML = alumnos
      .map(
        (alumno) => `
        <div class="data-item">
            <strong>${alumno.nombre}</strong>
            <div class="detail">
                <span class="badge badge-grado">${alumno.grado}</span>
            </div>
        </div>
    `
      )
      .join("");

    
    document.getElementById("totalAlumnos").textContent = alumnos.length;
  } catch (error) {
    console.error("Error al mostrar alumnos:", error);
  }
}

async function mostrarMaterias() {
  try {
    const materias = await obtenerMaterias();

    const container = document.getElementById("materiasList");

    if (materias.length === 0) {
      container.innerHTML =
        '<div class="empty-state"><div class="icon">📖</div><p>No hay materias registradas</p></div>';
      return;
    }

    container.innerHTML = materias
      .map(
        (materia) => `
        <div class="data-item">
            <strong>${materia.nombre}</strong>
            <div class="detail">👨‍🏫 ${materia.profesor}</div>
        </div>
    `
      )
      .join("");

    document.getElementById("totalMaterias").textContent = materias.length;
  } catch (error) {
    console.error("Error al mostrar materias:", error);
  }
}

async function mostrarNotas() {
  try {
  const notas = await obtenerNotas();
  const alumnos = await obtenerAlumnos();
  const materias = await obtenerMaterias();
    const container = document.getElementById("notasContainer");

  console.log("mostrarNotas -> tamaños -> notas, alumnos, materias:", notas.length, alumnos.length, materias.length);

    if (notas.length === 0) {
      container.innerHTML =
        '<div class="empty-state"><div class="icon">📊</div><p>No hay notas registradas</p></div>';
      return;
    }

    const alumnosMap = new Map(alumnos.map((a) => [a.id, a]));
    const materiasMap = new Map(materias.map((m) => [m.id, m]));

    const notasConRelaciones = notas.map((nota) => {
      const alumno = alumnosMap.get(nota.alumnoId);
      const materia = materiasMap.get(nota.materiaId);
      return {
        ...nota,
        alumnoNombre: alumno ? alumno.nombre : "Desconocido",
        alumnoGrado: alumno ? alumno.grado : "",
        materiaNombre: materia ? materia.nombre : "Desconocida",
        materiaProfesor: materia ? materia.profesor : "",
      };
    });

    notasConRelaciones.sort((a, b) =>
      a.alumnoNombre.localeCompare(b.alumnoNombre)
    );

    container.innerHTML = `
        <table class="notas-table">
            <thead>
                <tr>
                    <th>Alumno</th>
                    <th>Grado</th>
                    <th>Materia</th>
                    <th>Profesor</th>
                    <th>Nota</th>
                </tr>
            </thead>
            <tbody>
                ${notasConRelaciones
                  .map(
                    (nota) => `
                    <tr>
                        <td><strong>${nota.alumnoNombre}</strong></td>
                        <td>${nota.alumnoGrado}</td>
                        <td>${nota.materiaNombre}</td>
                        <td>${nota.materiaProfesor}</td>
                        <td>
                            <span class="badge badge-nota ${obtenerClaseNota(
                              nota.nota
                            )}">
                                ${nota.nota}
                            </span>
                        </td>
                    </tr>
                `
                  )
                  .join("")}
            </tbody>
        </table>
    `;

    document.getElementById("totalNotas").textContent = notas.length;

    const promedio =
      notas.reduce((sum, nota) => sum + Number(nota.nota || 0), 0) / notas.length;
    document.getElementById("promedioGeneral").textContent =
      promedio.toFixed(1);
  } catch (error) {
    console.error("Error al mostrar notas:", error);
  }
}

// Cargar y mostrar todos los datos
async function cargarDatos() {
  try {
    await mostrarAlumnos();
    await mostrarMaterias();
    await mostrarNotas();
  } catch (error) {
    console.error("Error al cargar datos:", error);
  }
}

// Función principal que se ejecuta al cargar la página
async function init() {
  try {
    await cargarDatos();
  } catch (error) {
    console.error("Error al inicializar:", error);
  }
}

// Ejecutar cuando el HTML esté completamente cargado
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}