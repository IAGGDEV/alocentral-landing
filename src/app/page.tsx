'use client';

import { useState } from 'react';

interface Tutorial {
  id: string;
  title: string;
  icon: string;
  message: string;
}

const tutorials: Tutorial[] = [
  {
    id: "compra-web",
    title: "COMPRA EN PÁGINA WEB 24/7",
    icon: "🛒",
    message: "¡Entra a este tutorial para aprender cómo comprar en nuestra página web las 24 horas!"
  },
  {
    id: "linea-compras",
    title: "LÍNEA PARA COMPRAS",
    icon: "📞",
    message: "Descubre cómo contactar nuestra línea especializada para compras"
  },
  {
    id: "gestiona-credito",
    title: "GESTIONA TU CRÉDITO (SÓLO EL VALOR DE LA COMPRA)",
    icon: "🏛️",
    message: "Tutorial: Cómo gestionar tu crédito para compras"
  },
  {
    id: "catalogo-nuevos",
    title: "CATÁLOGO EQUIPOS NUEVOS",
    icon: "📱",
    message: "Explora nuestro catálogo completo de equipos nuevos"
  },
  {
    id: "catalogo-exhibicion",
    title: "CATÁLOGO EQUIPOS DE EXHIBICIÓN, SEMINUEVOS Y USADOS",
    icon: "📱",
    message: "Descubre equipos de exhibición, seminuevos y usados"
  },
  {
    id: "catalogo-accesorios",
    title: "CATÁLOGO ACCESORIOS",
    icon: "🎧",
    message: "Tutorial completo del catálogo de accesorios"
  },
  {
    id: "servicio-tecnico",
    title: "LÍNEA DE SERVICIO TÉCNICO",
    icon: "⚙️",
    message: "Obtén ayuda técnica especializada en este tutorial"
  },
  {
    id: "garantias",
    title: "LÍNEA DE GARANTÍAS",
    icon: "🏆",
    message: "Tutorial sobre nuestro sistema de garantías"
  },
  {
    id: "pqrs",
    title: "LÍNEA DE PQRS",
    icon: "❓",
    message: "Aprende sobre nuestro sistema de PQRS"
  },
  {
    id: "politicas",
    title: "VER POLÍTICAS DE GARANTÍA Y RETRACTO",
    icon: "📄",
    message: "Consulta nuestras políticas de garantía y retracto"
  }
];

export default function Home() {
  const [selectedTutorial, setSelectedTutorial] = useState<Tutorial | null>(null);

  const handleTutorialClick = (tutorial: Tutorial) => {
    setSelectedTutorial(tutorial);
    alert(tutorial.message);
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-black">
      {/* Fondo espacial animado */}
      <div className="absolute inset-0 bg-gradient-to-br from-gray-900 via-black to-gray-800">
        {/* Estrellas */}
        <div className="absolute inset-0">
          {[...Array(200)].map((_, i) => (
            <div
              key={i}
              className="absolute bg-white rounded-full animate-pulse"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                width: `${Math.random() * 3 + 1}px`,
                height: `${Math.random() * 3 + 1}px`,
                animationDelay: `${Math.random() * 3}s`,
                animationDuration: `${Math.random() * 3 + 2}s`
              }}
            />
          ))}
        </div>
        
        {/* Efectos de luz flotantes */}
        <div className="absolute inset-0">
          {[...Array(15)].map((_, i) => (
            <div
              key={`light-${i}`}
              className="absolute rounded-full bg-white opacity-20 blur-xl animate-float"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                width: `${Math.random() * 200 + 100}px`,
                height: `${Math.random() * 200 + 100}px`,
                animationDelay: `${Math.random() * 10}s`,
                animationDuration: `${Math.random() * 10 + 10}s`
              }}
            />
          ))}
        </div>
      </div>

      {/* Contenido principal */}
      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen p-4">
        {/* Logo y título */}
        <div className="text-center mb-8">
          <div className="mb-6">
            <div className="w-32 h-32 mx-auto bg-white rounded-full flex items-center justify-center shadow-2xl mb-4">
              <div className="text-center">
                <div className="text-red-500 font-black text-3xl">Aló!</div>
                <div className="bg-gray-800 text-white text-xs font-bold px-3 py-1 rounded-full mt-1">
                  CENTRAL MÓVIL
                </div>
              </div>
            </div>
          </div>
          
          <h1 className="text-white font-bold text-2xl mb-2">
            ALOCENTRALMOVIL 📱
          </h1>
          <p className="text-gray-300 text-lg mb-6">
            La Empresa Líder de Tecnología en Colombia.
          </p>
          
          {/* Redes sociales */}
          <div className="flex justify-center space-x-4 mb-8">
            <div className="w-10 h-10 bg-gray-700 rounded-full flex items-center justify-center text-white hover:bg-gray-600 transition-colors cursor-pointer">
              📷
            </div>
            <div className="w-10 h-10 bg-gray-700 rounded-full flex items-center justify-center text-white hover:bg-gray-600 transition-colors cursor-pointer">
              📘
            </div>
            <div className="w-10 h-10 bg-gray-700 rounded-full flex items-center justify-center text-white hover:bg-gray-600 transition-colors cursor-pointer">
              🎬
            </div>
            <div className="w-10 h-10 bg-gray-700 rounded-full flex items-center justify-center text-white hover:bg-gray-600 transition-colors cursor-pointer">
              ✉️
            </div>
            <div className="w-10 h-10 bg-gray-700 rounded-full flex items-center justify-center text-white hover:bg-gray-600 transition-colors cursor-pointer">
              🐦
            </div>
          </div>
          
          {/* Horarios */}
          <div className="text-white font-semibold text-lg mb-8">
            HORARIOS DE ATENCIÓN: LUNES A SÁBADOS 8AM A 7PM ⏰
          </div>
        </div>

        {/* Botones de tutoriales */}
        <div className="w-full max-w-2xl space-y-4">
          {tutorials.map((tutorial) => (
            <button
              key={tutorial.id}
              onClick={() => handleTutorialClick(tutorial)}
              className="w-full bg-gray-300 hover:bg-gray-200 text-gray-800 font-semibold py-4 px-6 rounded-full transition-all duration-300 transform hover:scale-105 shadow-lg flex items-center justify-center space-x-3"
            >
              <span className="text-blue-600 text-xl">{tutorial.icon}</span>
              <span className="text-center">{tutorial.title}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Estilos para animaciones */}
      <style jsx>{`
        @keyframes float {
          0%, 100% { 
            transform: translateY(0px) translateX(0px); 
          }
          25% { 
            transform: translateY(-20px) translateX(10px); 
          }
          50% { 
            transform: translateY(-40px) translateX(-10px); 
          }
          75% { 
            transform: translateY(-20px) translateX(5px); 
          }
        }
        
        .animate-float {
          animation: float 15s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}