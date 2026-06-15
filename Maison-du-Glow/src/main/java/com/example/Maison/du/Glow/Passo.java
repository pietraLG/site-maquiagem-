package com.example.Maison.du.Glow;

import jakarta.persistence.*;

@Entity
@Table(name = "passos")
public class Passo {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    private String cursoId;
    private String categoria;
    private String titulo;
    
    @Column(columnDefinition = "TEXT")
    private String instrucoes;
    private String produtos;
    private String videoUrl;

    // Getters e Setters (para o Java conseguir ler e escrever os dados)
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getCursoId() { return cursoId; }
    public void setCursoId(String cursoId) { this.cursoId = cursoId; }
    public String getCategoria() { return categoria; }
    public void setCategoria(String categoria) { this.categoria = categoria; }
    public String getTitulo() { return titulo; }
    public void setTitulo(String titulo) { this.titulo = titulo; }
    public String getInstrucoes() { return instrucoes; }
    public void setInstrucoes(String instrucoes) { this.instrucoes = instrucoes; }
    public String getProdutos() { return produtos; }
    public void setProdutos(String produtos) { this.produtos = produtos; }
    public String getVideoUrl() { return videoUrl; }
    public void setVideoUrl(String videoUrl) { this.videoUrl = videoUrl; }
}