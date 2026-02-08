import React, { useRef, useEffect } from 'react';
import * as THREE from 'three';
import { Badge } from '@/components/ui/badge';

export default function VehicleDisplay3D({ vehicle }) {
  const mountRef = useRef(null);
  const sceneRef = useRef(null);
  const animationRef = useRef(null);

  useEffect(() => {
    if (!mountRef.current || !vehicle) return;

    // Scene setup
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf4f4f4);
    sceneRef.current = scene;

    // Camera
    const camera = new THREE.PerspectiveCamera(
      45,
      mountRef.current.clientWidth / mountRef.current.clientHeight,
      0.1,
      1000
    );
    camera.position.set(4, 2, 6);
    camera.lookAt(0, 0, 0);

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(mountRef.current.clientWidth, mountRef.current.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    mountRef.current.appendChild(renderer.domElement);

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(5, 10, 7.5);
    directionalLight.castShadow = true;
    directionalLight.shadow.mapSize.width = 2048;
    directionalLight.shadow.mapSize.height = 2048;
    scene.add(directionalLight);

    const fillLight = new THREE.DirectionalLight(0xffd100, 0.3);
    fillLight.position.set(-5, 3, -5);
    scene.add(fillLight);

    // Car body - sleek sedan/hatchback shape
    const carGroup = new THREE.Group();

    // Main body
    const bodyGeometry = new THREE.BoxGeometry(2.2, 0.7, 1.2);
    const bodyMaterial = new THREE.MeshPhongMaterial({ 
      color: 0x003a70,
      shininess: 100,
      specular: 0x444444
    });
    const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
    body.position.y = 0.5;
    body.castShadow = true;
    carGroup.add(body);

    // Cabin/roof
    const cabinGeometry = new THREE.BoxGeometry(1.4, 0.6, 1.1);
    const cabinMaterial = new THREE.MeshPhongMaterial({ 
      color: 0x003a70,
      shininess: 100,
      specular: 0x444444
    });
    const cabin = new THREE.Mesh(cabinGeometry, cabinMaterial);
    cabin.position.set(-0.1, 1.0, 0);
    cabin.castShadow = true;
    carGroup.add(cabin);

    // Windows
    const windowMaterial = new THREE.MeshPhongMaterial({ 
      color: 0x1a1a1a,
      transparent: true,
      opacity: 0.7,
      shininess: 100
    });

    const frontWindow = new THREE.BoxGeometry(0.02, 0.5, 1.0);
    const frontWindowMesh = new THREE.Mesh(frontWindow, windowMaterial);
    frontWindowMesh.position.set(0.6, 1.0, 0);
    carGroup.add(frontWindowMesh);

    const backWindow = new THREE.BoxGeometry(0.02, 0.5, 1.0);
    const backWindowMesh = new THREE.Mesh(backWindow, windowMaterial);
    backWindowMesh.position.set(-0.8, 1.0, 0);
    carGroup.add(backWindowMesh);

    // Hood detail
    const hoodGeometry = new THREE.BoxGeometry(0.6, 0.05, 1.15);
    const hoodMaterial = new THREE.MeshPhongMaterial({ 
      color: 0xffd100,
      shininess: 80
    });
    const hood = new THREE.Mesh(hoodGeometry, hoodMaterial);
    hood.position.set(1.4, 0.575, 0);
    hood.castShadow = true;
    carGroup.add(hood);

    // Wheels
    const wheelGeometry = new THREE.CylinderGeometry(0.35, 0.35, 0.25, 32);
    const wheelMaterial = new THREE.MeshPhongMaterial({ 
      color: 0x1a1a1a,
      shininess: 50
    });

    const rimMaterial = new THREE.MeshPhongMaterial({ 
      color: 0xcccccc,
      shininess: 100
    });

    const wheelPositions = [
      { x: 0.8, z: 0.7 },
      { x: 0.8, z: -0.7 },
      { x: -0.8, z: 0.7 },
      { x: -0.8, z: -0.7 }
    ];

    wheelPositions.forEach((pos) => {
      const wheel = new THREE.Mesh(wheelGeometry, wheelMaterial);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(pos.x, 0.35, pos.z);
      wheel.castShadow = true;
      carGroup.add(wheel);

      const rimGeometry = new THREE.CylinderGeometry(0.2, 0.2, 0.27, 32);
      const rim = new THREE.Mesh(rimGeometry, rimMaterial);
      rim.rotation.z = Math.PI / 2;
      rim.position.set(pos.x, 0.35, pos.z);
      carGroup.add(rim);
    });

    // Headlights
    const headlightGeometry = new THREE.SphereGeometry(0.15, 16, 16);
    const headlightMaterial = new THREE.MeshPhongMaterial({ 
      color: 0xffff99,
      emissive: 0xffff44,
      shininess: 100
    });
    
    const headlightLeft = new THREE.Mesh(headlightGeometry, headlightMaterial);
    headlightLeft.position.set(1.75, 0.6, 0.4);
    carGroup.add(headlightLeft);

    const headlightRight = new THREE.Mesh(headlightGeometry, headlightMaterial);
    headlightRight.position.set(1.75, 0.6, -0.4);
    carGroup.add(headlightRight);

    scene.add(carGroup);

    // Ground
    const groundGeometry = new THREE.CircleGeometry(8, 64);
    const groundMaterial = new THREE.MeshStandardMaterial({ 
      color: 0xe8e8e8,
      roughness: 0.8,
      metalness: 0.2
    });
    const ground = new THREE.Mesh(groundGeometry, groundMaterial);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.01;
    ground.receiveShadow = true;
    scene.add(ground);

    // Animation
    let rotation = 0;
    const animate = () => {
      animationRef.current = requestAnimationFrame(animate);
      rotation += 0.003;
      carGroup.rotation.y = rotation;
      renderer.render(scene, camera);
    };
    animate();

    // Handle resize
    const handleResize = () => {
      if (mountRef.current) {
        const width = mountRef.current.clientWidth;
        const height = mountRef.current.clientHeight;
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer.setSize(width, height);
      }
    };
    window.addEventListener('resize', handleResize);

    // Cleanup
    return () => {
      window.removeEventListener('resize', handleResize);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      if (mountRef.current && renderer.domElement) {
        mountRef.current.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, [vehicle]);

  if (!vehicle) return null;

  return (
    <div className="bg-white rounded-xl p-5 shadow-sm flex flex-col h-[280px]">
      <div 
        ref={mountRef} 
        className="rounded-lg overflow-hidden mb-3"
        style={{ height: '140px' }}
      />
      
      <div className="space-y-2 border-t pt-3 flex-1">
        <div className="grid grid-cols-3 gap-2 text-xs">
          <div>
            <p className="text-[#6B6B6B] mb-0.5">Make</p>
            <p className="font-bold text-[#003A70]">{vehicle.make}</p>
          </div>
          <div>
            <p className="text-[#6B6B6B] mb-0.5">Model</p>
            <p className="font-bold text-[#003A70]">{vehicle.model}</p>
          </div>
          <div>
            <p className="text-[#6B6B6B] mb-0.5">Year</p>
            <p className="font-semibold text-[#1A1A1A]">{vehicle.year}</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div>
            <p className="text-[#6B6B6B] mb-0.5">Fuel Type</p>
            <p className="font-semibold text-[#1A1A1A] capitalize">{vehicle.fuel_type}</p>
          </div>
          <div>
            <p className="text-[#6B6B6B] mb-0.5">Engine Size</p>
            <Badge className="bg-[#FFD100] text-[#003A70] text-sm font-bold px-2 py-0.5">
              {vehicle.engine} CC
            </Badge>
          </div>
        </div>
      </div>
    </div>
  );
}