package com.example.Maison.du.Glow;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.io.File;
import java.nio.file.Paths;
import java.util.List;

@RestController
@RequestMapping("/api/passos")
@CrossOrigin("*")
public class PassoController {

    @Autowired
    private PassoRepository passoRepository;

    // 1. Endpoint para SALVAR um passo e o VÍDEO
    @PostMapping("/criar")
    public ResponseEntity<String> criarPasso(
            @RequestParam("cursoId") String cursoId,
            @RequestParam("categoria") String categoria,
            @RequestParam("titulo") String titulo,
            @RequestParam("instrucoes") String instrucoes,
            @RequestParam("produtos") String produtos,
            @RequestParam("video") MultipartFile video) {
        
        try {
            // Define o caminho real da pasta de vídeos que criamos dentro do static
            String caminhoPasta = Paths.get("src", "main", "resources", "static", "videos").toAbsolutePath().toString();
            String nomeDoVideo = System.currentTimeMillis() + "_" + video.getOriginalFilename();
            
            File arquivoDestino = new File(caminhoPasta + File.separator + nomeDoVideo);
            video.transferTo(arquivoDestino); // Salva o arquivo na pasta do PC

            // Salva as informações no banco H2
            Passo novoPasso = new Passo();
            novoPasso.setCursoId(cursoId);
            novoPasso.setCategoria(categoria);
            novoPasso.setTitulo(titulo);
            novoPasso.setInstrucoes(instrucoes);
            novoPasso.setProdutos(produtos);
            novoPasso.setVideoUrl("/videos/" + nomeDoVideo); // Caminho relativo para o HTML ler

            passoRepository.save(novoPasso);

            return ResponseEntity.ok("Sucesso! Passo e vídeo salvos no banco H2.");
        } catch (Exception e) {
            return ResponseEntity.status(500).body("Erro ao salvar: " + e.getMessage());
        }
    }

    // 2. Endpoint para BUSCAR os passos de um curso e mandar de volta pro site
    @GetMapping("/curso/{cursoId}")
    public List<Passo> listarPassosPorCurso(@PathVariable String cursoId) {
        return passoRepository.findByCursoId(cursoId);
    }
}