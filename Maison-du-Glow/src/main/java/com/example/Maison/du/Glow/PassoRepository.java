package com.example.Maison.du.Glow;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface PassoRepository extends JpaRepository<Passo, Long> {
    // Comando customizado para buscar os passos de um curso específico
    List<Passo> findByCursoId(String cursoId);
}
