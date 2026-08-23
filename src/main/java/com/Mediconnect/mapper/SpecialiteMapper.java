package com.Mediconnect.mapper;

import java.util.List;

import org.springframework.stereotype.Component;

import com.Mediconnect.Dto.DtoReponse.SpecialiteDtoReponse;
import com.Mediconnect.Dto.DtoRequest.SpecialiteDtoRequest;
import com.Mediconnect.Entities.Specialite;

@Component
public class SpecialiteMapper {
    public Specialite toEntity(SpecialiteDtoRequest specialiteDtoRequest){
        Specialite specialite = new Specialite();
        specialite.setNom(specialiteDtoRequest.nom());
        specialite.setDescription(specialiteDtoRequest.description());
        return specialite;
    }

    public SpecialiteDtoReponse toReponse(Specialite specialite){
        return new SpecialiteDtoReponse(
                specialite.getId(),
                specialite.getNom(),
                specialite.getDescription()
        );
    }

    public List<SpecialiteDtoReponse> toReponseList(List<Specialite> specialiteList){
        return specialiteList.stream().map(this::toReponse).toList();
    }
}